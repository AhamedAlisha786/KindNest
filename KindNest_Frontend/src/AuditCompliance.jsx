import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  getOrphanageProfile,
  getSuccessfulDonationsByNeed,
} from "./api";
import { formatINR } from "./currency";
import { useAuth } from "./ContextApi/AuthContext";
import "./AuditCompliance.css";

function Icon({ children }) {
  return (
    <span className="material-symbols-outlined" aria-hidden="true">
      {children}
    </span>
  );
}

function getNeedId(need) {
  const id = need?.id ?? need?.needId;
  return id === undefined || id === null ? "" : String(id);
}

function getDonationDate(donation) {
  return (
    donation?.createdAt ||
    donation?.createdDate ||
    donation?.donationDate ||
    donation?.updatedAt ||
    ""
  );
}

function formatDateTime(value) {
  if (!value) return "Date not recorded";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date not recorded";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function csvCell(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

export default function AuditCompliance({
  orphanage,
  needs,
  orphanageId,
  accessToken,
}) {
  const { role } = useAuth();
  const [profileState, setProfileState] = useState({
    id: "",
    profile: null,
    error: "",
  });
  const [ledgerState, setLedgerState] = useState({
    key: "",
    rows: [],
    error: "",
  });
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState("all");
  const [notice, setNotice] = useState("");

  const needIds = useMemo(
    () => [...new Set(needs.map(getNeedId).filter(Boolean))],
    [needs]
  );
  const needKey = JSON.stringify(needIds);
  const needNames = useMemo(
    () =>
      new Map(
        needs
          .map((need) => [getNeedId(need), need.title || need.needTitle || "Community need"])
          .filter(([id]) => id)
      ),
    [needs]
  );

  useEffect(() => {
    if (!orphanageId || role !== "ORPHANAGE") return undefined;
    let active = true;

    getOrphanageProfile(orphanageId, accessToken)
      .then((profile) => {
        if (active) setProfileState({ id: orphanageId, profile, error: "" });
      })
      .catch((error) => {
        if (active) {
          setProfileState({
            id: orphanageId,
            profile: null,
            error:
              error instanceof Error
                ? error.message
                : "Could not load compliance profile details.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [orphanageId, accessToken, role]);

  useEffect(() => {
    if (!orphanageId || role !== "ORPHANAGE") return undefined;
    let active = true;
    const ids = JSON.parse(needKey);

    Promise.all(
      ids.map(async (needId) => {
        const donations = await getSuccessfulDonationsByNeed(
          needId,
          accessToken
        );
        return donations.map((donation) => ({
          ...donation,
          linkedNeedId: needId,
          linkedNeedTitle:
            needNames.get(needId) ||
            donation.needTitle ||
            donation.need?.title ||
            "Community need",
        }));
      })
    )
      .then((groups) => {
        if (!active) return;
        const rows = groups.flat().sort((left, right) => {
          const leftTime = new Date(getDonationDate(left)).getTime() || 0;
          const rightTime = new Date(getDonationDate(right)).getTime() || 0;
          return rightTime - leftTime;
        });
        setLedgerState({ key: needKey, rows, error: "" });
      })
      .catch((error) => {
        if (active) {
          setLedgerState({
            key: needKey,
            rows: [],
            error:
              error instanceof Error
                ? error.message
                : "Could not load verified donation records.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [orphanageId, accessToken, role, needKey, needNames]);

  if (!orphanageId || role !== "ORPHANAGE") {
    return (
      <section className="audit-access-notice" role="alert">
        <Icon>lock</Icon>
        <div>
          <strong>Orphanage account required</strong>
          <p>Sign in with an orphanage account to view audit and compliance records.</p>
          <Link to="/login">Go to sign in</Link>
        </div>
      </section>
    );
  }

  const ledgerLoading = ledgerState.key !== needKey;
  const ledgerError = ledgerLoading ? "" : ledgerState.error;
  const rows = ledgerLoading || ledgerError ? [] : ledgerState.rows;
  const profile =
    profileState.id === orphanageId ? profileState.profile || {} : {};
  const registrationNumber =
    profile.registrationNumber || orphanage?.registrationNumber || "";
  const licenseAgency = profile.licenseAgency || orphanage?.licenseAgency || "";
  const renewalDate =
    profile.licenseRenewalDate || orphanage?.licenseRenewalDate || "";
  const parsedRenewalDate = renewalDate ? new Date(renewalDate) : null;
  const isRenewalPast =
    parsedRenewalDate &&
    !Number.isNaN(parsedRenewalDate.getTime()) &&
    parsedRenewalDate.getTime() < Date.now();
  const licenseStatus = !registrationNumber
    ? "License record not found"
    : isRenewalPast
      ? "Renewal date has passed"
      : renewalDate
        ? "License details on file"
        : "Expiry date not provided";
  const licenseTone =
    !registrationNumber || isRenewalPast ? "attention" : "recorded";
  const totalSuccessfulAmount = rows.reduce((total, donation) => {
    const amount = Number(donation.amount ?? donation.donationAmount);
    return Number.isFinite(amount) ? total + amount : total;
  }, 0);

  const filteredRows = rows.filter((donation) => {
    const reference =
      donation.donationId || donation.id || donation.transactionId || "";
    const paymentReference =
      donation.razorpayPaymentId || donation.paymentId || "";
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      `${reference} ${paymentReference} ${donation.linkedNeedTitle}`
        .toLowerCase()
        .includes(query);
    if (!matchesSearch || period === "all") return matchesSearch;

    const dateValue = getDonationDate(donation);
    const timestamp = dateValue ? new Date(dateValue).getTime() : NaN;
    if (Number.isNaN(timestamp)) return false;
    const days = period === "30" ? 30 : 90;
    return timestamp >= Date.now() - days * 24 * 60 * 60 * 1000;
  });

  const exportLedger = () => {
    if (!filteredRows.length) {
      setNotice("There are no successful donation records to export.");
      return;
    }

    const header = [
      "Donation reference",
      "Date",
      "Linked need",
      "Amount (INR)",
      "Razorpay payment reference",
      "Status",
    ];
    const csvRows = filteredRows.map((donation) => [
      donation.donationId || donation.id || donation.transactionId || "",
      getDonationDate(donation),
      donation.linkedNeedTitle,
      donation.amount ?? donation.donationAmount ?? "",
      donation.razorpayPaymentId || donation.paymentId || "",
      "Successful",
    ]);
    const csv = [header, ...csvRows]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" })
    );
    const downloadLink = document.createElement("a");
    downloadLink.href = url;
    downloadLink.download = "kindnest-successful-donations.csv";
    downloadLink.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="audit-compliance">
      <header className="audit-page-heading">
        <div className="audit-heading-copy">
          <span className="audit-trust-label">
            <Icon>verified_user</Icon>
            KindNest Trust Architecture
          </span>
          <h1>Audit, Compliance &amp; Escrow Verification</h1>
          <p>
            Review the licensing details and successful donation records currently
            available for{" "}
            {orphanage?.officialLegalName ||
              orphanage?.organizationName ||
              orphanage?.orphanageName ||
              "your sanctuary"}
            .
          </p>
        </div>
        <div className="audit-heading-actions">
          <button
            type="button"
            className="audit-button audit-button--primary"
            onClick={() => window.print()}
          >
            <Icon>print</Icon>
            Print / Save Audit Summary
          </button>
          <button
            type="button"
            className="audit-button audit-button--secondary"
            onClick={() =>
              setNotice(
                "Audit re-verification requests are not connected to the backend yet."
              )
            }
          >
            <Icon>sync</Icon>
            Request Re-Verification Audit
          </button>
        </div>
      </header>

      {notice && (
        <div className="audit-notice" role="status">
          <Icon>info</Icon>
          <span>{notice}</span>
          <button
            type="button"
            aria-label="Dismiss notice"
            onClick={() => setNotice("")}
          >
            <Icon>close</Icon>
          </button>
        </div>
      )}

      <section className={`audit-status-banner is-${licenseTone}`}>
        <div className="audit-status-copy">
          <span className="audit-status-kicker">
            <i />
            Compliance profile
          </span>
          <h2>{licenseStatus}</h2>
          <p>
            {registrationNumber
              ? `Registration / license reference: ${registrationNumber}`
              : "Add a registration or license reference in the sanctuary profile to show it here."}
          </p>
        </div>
        <div className="audit-inspection-summary">
          <div>
            <span>Last inspection</span>
            <strong>Not recorded</strong>
            <small>No inspection record is available in the current portal data.</small>
          </div>
          <div>
            <span>Next scheduled audit</span>
            <strong>Not scheduled</strong>
            <small>Contact KindNest to arrange a re-verification.</small>
          </div>
        </div>
      </section>

      <section className="audit-metrics" aria-label="Audit record summary">
        <article>
          <div className="audit-metric-top">
            <span>Successful donations</span>
            <i className="is-teal"><Icon>account_balance_wallet</Icon></i>
          </div>
          <strong>{ledgerLoading || ledgerError ? "—" : formatINR(totalSuccessfulAmount)}</strong>
          <small>
            {ledgerError
              ? "Donation records could not be loaded"
              : `${rows.length} verified payment${rows.length === 1 ? "" : "s"}`}
          </small>
        </article>
        <article>
          <div className="audit-metric-top">
            <span>Payment records</span>
            <i className="is-green"><Icon>receipt_long</Icon></i>
          </div>
          <strong>{ledgerLoading || ledgerError ? "—" : rows.length}</strong>
          <small>Successful records from the donation API</small>
        </article>
        <article>
          <div className="audit-metric-top">
            <span>License renewal</span>
            <i className="is-coral"><Icon>event_available</Icon></i>
          </div>
          <strong className="audit-metric-status">
            {renewalDate ? formatDateTime(renewalDate).split(",")[0] : "Not provided"}
          </strong>
          <small>{profileState.error || licenseStatus}</small>
        </article>
        <article>
          <div className="audit-metric-top">
            <span>Sanctuary needs</span>
            <i className="is-aqua"><Icon>inventory_2</Icon></i>
          </div>
          <strong>{needs.length}</strong>
          <small>Needs linked to this orphanage account</small>
        </article>
      </section>

      <section className="audit-records-card">
        <div className="audit-records-heading">
          <div>
            <h2><Icon>history_edu</Icon>Successful Donation Ledger</h2>
            <p>
              Records are loaded from successful payments associated with your
              needs. Vendor invoices, escrow hashes, and delivery proofs are not
              available through the current donation API.
            </p>
          </div>
          <div className="audit-ledger-tools">
            <label className="audit-search">
              <Icon>search</Icon>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Filter reference or need"
                aria-label="Filter donation records"
              />
            </label>
            <select
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
              aria-label="Filter donation dates"
            >
              <option value="all">All dates</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>
            <button
              type="button"
              className="audit-export-button"
              onClick={exportLedger}
              aria-label="Download successful donation ledger as CSV"
              title="Download CSV"
            >
              <Icon>download</Icon>
            </button>
          </div>
        </div>

        {ledgerError && (
          <div className="audit-ledger-message is-error" role="alert">
            Could not load successful donation records: {ledgerError}
          </div>
        )}
        {ledgerLoading ? (
          <div className="audit-ledger-message" role="status">
            Loading successful donation records…
          </div>
        ) : !ledgerError && filteredRows.length === 0 ? (
          <div className="audit-ledger-message">
            {rows.length
              ? "No records match these filters."
              : "No successful donation records are available for this sanctuary yet."}
          </div>
        ) : (
          <div className="audit-table-wrap">
            <table className="audit-table">
              <thead>
                <tr>
                  <th scope="col">Donation reference</th>
                  <th scope="col">Date &amp; time</th>
                  <th scope="col">Need / campaign</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Payment reference</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((donation, index) => {
                  const reference =
                    donation.donationId ||
                    donation.id ||
                    donation.transactionId ||
                    `Donation ${index + 1}`;
                  const paymentReference =
                    donation.razorpayPaymentId ||
                    donation.paymentId ||
                    donation.razorpayOrderId ||
                    "";
                  const amount = Number(
                    donation.amount ?? donation.donationAmount
                  );
                  return (
                    <tr key={`${reference}-${donation.linkedNeedId}`}>
                      <td className="audit-reference">{reference}</td>
                      <td>{formatDateTime(getDonationDate(donation))}</td>
                      <td>{donation.linkedNeedTitle}</td>
                      <td className="audit-amount">
                        {Number.isFinite(amount) ? formatINR(amount) : "—"}
                      </td>
                      <td className="audit-payment-reference">
                        {paymentReference || "Not provided"}
                      </td>
                      <td>
                        <span className="audit-payment-status">
                          <Icon>check_circle</Icon>
                          Successful
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="audit-compliance-details">
        <div className="audit-compliance-details__copy">
          <span className="audit-document-icon"><Icon>verified_user</Icon></span>
          <div>
            <span className="audit-section-kicker">Sanctuary records</span>
            <h2>Licensing &amp; Compliance Details</h2>
            <p>
              This summary reflects information saved in the sanctuary profile;
              it does not replace an official inspection or certification.
            </p>
          </div>
        </div>
        <dl>
          <div>
            <dt>Registration / license</dt>
            <dd>{registrationNumber || "Not provided"}</dd>
          </div>
          <div>
            <dt>Licensing agency</dt>
            <dd>{licenseAgency || "Not provided"}</dd>
          </div>
          <div>
            <dt>Registered entity</dt>
            <dd>
              {profile.registeredLegalEntityName ||
                orphanage?.officialLegalName ||
                orphanage?.organizationName ||
                "Not provided"}
            </dd>
          </div>
          <div>
            <dt>Renewal date</dt>
            <dd>{renewalDate ? formatDateTime(renewalDate).split(",")[0] : "Not provided"}</dd>
          </div>
        </dl>
        <Link to="/orphanage-profile" className="audit-profile-link">
          Review sanctuary profile
          <Icon>arrow_forward</Icon>
        </Link>
      </section>

      <section className="audit-ombudsman">
        <span className="audit-ombudsman-icon"><Icon>lock_open</Icon></span>
        <div>
          <h2>Confidential Oversight &amp; Ombudsman</h2>
          <p>
            The secure report intake is not connected in this portal yet. Do not
            submit sensitive reports through an unconfigured form.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setNotice(
              "Secure ombudsman reporting is not configured in this portal yet."
            )
          }
        >
          <Icon>security</Icon>
          File a Secure Report
        </button>
      </section>
    </div>
  );
}
