import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { formatINR } from "./currency";
import { NEEDS } from "./needsData";
import { useAuth } from "./ContextApi/AuthContext";
import "./Donor.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { getDonationsByDonor } from "./api";

const impactCategories = [
  { name: "Warmth & Shelter", amount: 1940, percentage: 40, tone: "coral" },
  { name: "Education & STEM", amount: 1697.5, percentage: 35, tone: "teal" },
  { name: "Nutrition & Care", amount: 1212.5, percentage: 25, tone: "green" },
];

const priorityNeedIds = ["grace", "bloomfield"];
const summaryByPeriod = {
  year: { given: 4850, children: 142, deliveries: 14, pledge: 150 },
  all: { given: 12850, children: 318, deliveries: 42, pledge: 150 },
};

function Icon({ children, className = "" }) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {children}
    </span>
  );
}

function MetricCard({ label, value, note, noteIcon, icon, tone, badge }) {
  return (
    <article className="donor-metric-card">
      <div className="donor-metric-card__top">
        <span className={`donor-metric-card__icon ${tone}`}>
          <Icon>{icon}</Icon>
        </span>
        {badge && <span className="donor-metric-card__badge">{badge}</span>}
      </div>
      <div>
        <span className="donor-eyebrow">{label}</span>
        <strong className="donor-metric-card__value">{value}</strong>
        <p className="donor-metric-card__note">
          <Icon>{noteIcon}</Icon>
          {note}
        </p>
      </div>
    </article>
  );
}

function escapeCsvValue(value) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

function formatDonationAmount(amount, currency) {
  const value = Number(amount);
  if (!Number.isFinite(value)) return "—";
  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency: currency || "INR",
    }).format(value);
  } catch {
    return `${currency || "INR"} ${value.toLocaleString("en")}`;
  }
}

export default function Donor() {
  const {
    isAuthenticated,
    role,
    donorProfile,
    donorProfileError,
    donorProfileLoading,
    userId,
    accessToken,
  } = useAuth();
  const [period, setPeriod] = useState("year");
  const [ledgerPage, setLedgerPage] = useState(1);
  const [donations, setDonations] = useState([]);
  const [donationsLoading, setDonationsLoading] = useState(true);
  const [donationsError, setDonationsError] = useState("");
  const pageSize = 5;

  useEffect(() => {
    if (!userId || role !== "DONOR") {
      setDonations([]);
      setDonationsLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    setDonationsLoading(true);
    setDonationsError("");
    getDonationsByDonor(userId, accessToken, controller.signal)
      .then((result) => setDonations(result))
      .catch((error) => {
        if (controller.signal.aborted) return;
        setDonationsError(error instanceof Error ? error.message : "Could not load your donations.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setDonationsLoading(false);
      });

    return () => controller.abort();
  }, [userId, role, accessToken]);

  const visibleTransactions = useMemo(() => donations, [donations]);
  const pageCount = Math.max(1, Math.ceil(visibleTransactions.length / pageSize));
  const currentPage = Math.min(ledgerPage, pageCount);
  const pageTransactions = visibleTransactions.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );
  const summary = summaryByPeriod[period];
  const donorName = [donorProfile?.firstName, donorProfile?.lastName]
    .filter(Boolean)
    .join(" ");
  const memberSince = donorProfile?.createdAt
    ? new Date(donorProfile.createdAt)
    : null;
  const memberSinceLabel =
    memberSince && !Number.isNaN(memberSince.getTime())
      ? `Member since ${new Intl.DateTimeFormat("en", {
          month: "short",
          year: "numeric",
        }).format(memberSince)}`
      : "";
  const givingTypeLabel = donorProfile?.givingType
    ? donorProfile.givingType
        .toLowerCase()
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase())
    : "";
  const priorityNeeds = priorityNeedIds
    .map((id) => NEEDS.find((need) => need.id === id))
    .filter(Boolean);

  const handleDownloadLedger = () => {
    const rows = [
      ["Donation ID", "Need", "Amount", "Currency", "Payment Status"],
      ...visibleTransactions.map((transaction) => [
        transaction.donationId,
        transaction.needTitle,
        transaction.amount,
        transaction.currency,
        transaction.paymentStatus,
      ]),
    ];
    const csv = rows.map((row) => row.map(escapeCsvValue).join(",")).join("\n");
    const fileUrl = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" })
    );
    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = `kindnest-donation-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(fileUrl), 1000);
  };

  if (!isAuthenticated || role !== "DONOR") {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="donor-dashboard">
      <Navbar activeLink="dashboard" />

      <main className="donor-main">
        <section className="donor-welcome">
          <div className="donor-welcome__content">
            <div className="donor-member-badges">
              <span className="donor-member-badge">
                <Icon>favorite</Icon>
                KindNest donor
              </span>
              {givingTypeLabel && (
                <span className="donor-member-badge donor-member-badge--teal">
                  {givingTypeLabel} giving
                </span>
              )}
              {memberSinceLabel && (
                <span className="donor-member-since">{memberSinceLabel}</span>
              )}
            </div>

            <h1>
              Welcome back,{" "}
              <span>
                {donorProfileLoading
                  ? "loading your profile…"
                  : donorName || "Donor"}
              </span>
            </h1>
            {donorProfile?.email && (
              <p className="donor-welcome__email">{donorProfile.email}</p>
            )}
            {donorProfileError && (
              <p className="donor-profile-error" role="alert">
                Could not load donor profile: {donorProfileError}
              </p>
            )}
            <p className="donor-welcome__description">
              See how your giving supports verified sanctuaries through
              transparent escrow, careful delivery, and clear records.
            </p>

            <div className="donor-period-control">
              <div
                className="donor-period-tabs"
                role="group"
                aria-label="Giving history period"
              >
                <button
                  type="button"
                  className={period === "year" ? "is-active" : ""}
                  aria-pressed={period === "year"}
                  onClick={() => {
                    setPeriod("year");
                    setLedgerPage(1);
                  }}
                >
                  Past 12 Months
                </button>
                <button
                  type="button"
                  className={period === "all" ? "is-active" : ""}
                  aria-pressed={period === "all"}
                  onClick={() => {
                    setPeriod("all");
                    setLedgerPage(1);
                  }}
                >
                  All Time
                </button>
              </div>
              <span className="donor-reconciled">
                <Icon>sync</Icon>
                Summary preview
              </span>
            </div>
          </div>

          <div className="donor-welcome__actions">
            <Link className="donor-button donor-button--primary" to="/needs">
              <Icon>add_circle</Icon>
              Make a New Contribution
            </Link>
            <button
              type="button"
              className="donor-button donor-button--light"
              onClick={handleDownloadLedger}
            >
              <Icon>download</Icon>
              Download Giving Ledger CSV
            </button>
          </div>
        </section>

        <p className="donor-demo-notice" role="note">
          <Icon>info</Icon>
          Giving summaries and impact highlights are illustrative. Your live
          donation records appear in the ledger below.
        </p>

        <section className="donor-metrics" aria-label="Giving summary">
          <MetricCard
            label="Total given"
            value={formatINR(summary.given)}
            note="100% pass-through model"
            noteIcon="verified"
            icon="payments"
            tone="coral"
          />
          <MetricCard
            label="Lives supported"
            value={summary.children}
            note="Across verified sanctuaries"
            noteIcon="child_care"
            icon="groups"
            tone="teal"
            badge="Children"
          />
          <MetricCard
            label="Verification audit"
            value="100%"
            note={`${summary.deliveries} of ${summary.deliveries} proofs reviewed`}
            noteIcon="check_circle"
            icon="verified_user"
            tone="green"
            badge="Fulfilled"
          />
          <MetricCard
            label="Active pledge"
            value={`${formatINR(summary.pledge)}/mo`}
            note="Next auto-release: Dec 01"
            noteIcon="event_repeat"
            icon="autorenew"
            tone="neutral"
          />
        </section>

        <section className="donor-overview-grid">
          <article className="donor-panel donor-breakdown">
            <div className="donor-panel-heading">
              <div>
                <h2>Disbursement Breakdown</h2>
                <p>How your contributions support essential care</p>
              </div>
              <span className="donor-panel-tag">
                <Icon>verified_user</Icon>
                Zero overhead deductions
              </span>
            </div>

            <div
              className="donor-breakdown-bar"
              role="img"
              aria-label="Giving allocation: 40 percent warmth and shelter, 35 percent education, 25 percent nutrition and care"
            >
              {impactCategories.map((category) => (
                <span
                  key={category.name}
                  className={category.tone}
                  style={{ width: `${category.percentage}%` }}
                />
              ))}
            </div>

            <div className="donor-category-grid">
              {impactCategories.map((category) => (
                <div className="donor-category-card" key={category.name}>
                  <span className={`donor-category-dot ${category.tone}`} />
                  <strong>{category.name}</strong>
                  <b>{formatINR(category.amount)}</b>
                  <small>
                    {category.percentage}% of your example giving
                  </small>
                </div>
              ))}
            </div>

            <div className="donor-ledger-assurance">
              <span>
                <Icon>shield_check</Icon>
                Itemized receipts and delivery checks are recorded.
              </span>
              <a href="#donor-ledger">Explore giving ledger</a>
            </div>
          </article>

          <article className="donor-panel donor-priority">
            <div className="donor-panel-heading">
              <div>
                <h2>
                  <Icon>notifications_active</Icon>
                  Priority Needs
                </h2>
                <p>Current appeals from verified homes</p>
              </div>
              <span className="donor-urgent-tag">Urgent care</span>
            </div>

            <div className="donor-priority-list">
              {priorityNeeds.map((need) => (
                <article className="donor-priority-card" key={need.id}>
                  <div className="donor-priority-meta">
                    <span>{need.name}</span>
                    <b>{formatINR(Math.max(need.goal - need.raised, 0))} left</b>
                  </div>
                  <h3>{need.title}</h3>
                  <div
                    className="donor-priority-progress"
                    role="progressbar"
                    aria-label={`${need.title} funding`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={need.percent}
                  >
                    <span style={{ width: `${need.percent}%` }} />
                  </div>
                  <div className="donor-priority-bottom">
                    <span>
                      {need.percent}% funded · {need.donors} supporters
                    </span>
                    <Link to={`/needs/${need.id}`}>
                      View need <Icon>arrow_forward</Icon>
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            <Link className="donor-text-link" to="/needs">
              Explore all verified needs <Icon>arrow_forward</Icon>
            </Link>
          </article>
        </section>

        <section className="donor-panel donor-impact">
          <div className="donor-panel-heading donor-impact-heading">
            <div>
              <h2>
                <Icon>favorite</Icon>
                Community Impact Highlights
              </h2>
              <p>
                Sample campaign stories. Personal donor messages and delivery
                proof will appear when those updates are available.
              </p>
            </div>
            <span className="donor-panel-tag donor-panel-tag--green">
              <Icon>verified</Icon>
              Verified network
            </span>
          </div>

          <div className="donor-impact-grid">
            {priorityNeeds.map((need) => (
              <article className="donor-impact-card" key={need.id}>
                <div className="donor-impact-card__top">
                  <span className="donor-impact-avatar">
                    {need.name.slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <strong>{need.name}</strong>
                    <span>{need.location}</span>
                  </div>
                  <span className="donor-sample-label">Sample update</span>
                </div>
                <Link
                  to={`/needs/${need.id}`}
                  className="donor-impact-image-link"
                  aria-label={`View ${need.title}`}
                >
                  <img src={need.image} alt="" loading="lazy" />
                  <span>
                    <Icon>photo</Icon>
                    Campaign image
                  </span>
                </Link>
                <div className="donor-impact-card__body">
                  <h3>{need.title}</h3>
                  <p>{need.description}</p>
                  <Link to={`/needs/${need.id}`}>
                    Explore this need <Icon>arrow_forward</Icon>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="donor-panel donor-ledger" id="donor-ledger">
          <div className="donor-panel-heading donor-ledger-heading">
            <div>
              <h2>Payment &amp; Escrow Release Ledger</h2>
              <p>Your donations to community needs and their payment status.</p>
            </div>
          </div>

          <div className="donor-table-wrap">
            <table className="donor-table">
              <thead>
                <tr>
                  <th scope="col">Donation ID</th>
                  <th scope="col">Need</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Currency</th>
                  <th scope="col">Payment status</th>
                </tr>
              </thead>
              <tbody>
                {pageTransactions.map((transaction) => (
                  <tr key={transaction.donationId}>
                    <td>
                      <small>{transaction.donationId}</small>
                    </td>
                    <td>
                      {transaction.needId ? (
                        <Link
                          className="donor-record-link"
                          to={`/needs/${transaction.needId}`}
                        >
                          {transaction.needTitle || "View need"}
                        </Link>
                      ) : (
                        <strong>{transaction.needTitle || "Untitled need"}</strong>
                      )}
                    </td>
                    <td className="donor-table-amount">
                      {formatDonationAmount(transaction.amount, transaction.currency)}
                    </td>
                    <td>{transaction.currency || "—"}</td>
                    <td>
                      <span className="donor-status-pill">
                        <Icon>{String(transaction.paymentStatus).toUpperCase() === "SUCCESS" ? "check_circle" : "schedule"}</Icon>
                        {transaction.paymentStatus || "Unknown"}
                      </span>
                    </td>
                  </tr>
                ))}
                {pageTransactions.length === 0 && (
                  <tr>
                    <td colSpan="5" className="donor-empty-ledger">
                      {donationsLoading
                        ? "Loading your donations…"
                        : donationsError
                          ? `Could not load donations: ${donationsError}`
                          : "You have no donations yet."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="donor-ledger-footer">
            <span>
              Showing {pageTransactions.length} of {visibleTransactions.length} donations
            </span>
            <div
              className="donor-pagination"
              role="group"
              aria-label="Ledger pages"
            >
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setLedgerPage((page) => Math.max(1, page - 1))}
              >
                Previous
              </button>
              <span>
                {currentPage} / {pageCount}
              </span>
              <button
                type="button"
                disabled={currentPage === pageCount}
                onClick={() =>
                  setLedgerPage((page) => Math.min(pageCount, page + 1))
                }
              >
                Next
              </button>
            </div>
          </div>
        </section>

        <Footer />
      </main>
    </div>
  );
}
