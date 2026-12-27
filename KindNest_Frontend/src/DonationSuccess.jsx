import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { formatINR } from "./currency";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import "./DonationSuccess.css";

function Icon({ children }) {
  return (
    <span className="material-symbols-outlined" aria-hidden="true">
      {children}
    </span>
  );
}

export default function DonationSuccess() {
  const { state } = useLocation();
  const [shareStatus, setShareStatus] = useState("");
  const transaction = state?.transaction;
  const need = state?.need;
  const isTestMode = transaction?.testMode === true;
  const isDemoMode = transaction?.demoMode === true;
  const isVerifiedTransaction =
    typeof transaction?.donationId === "string" &&
    (isDemoMode || typeof transaction?.razorpayPaymentId === "string") &&
    Number.isFinite(Number(transaction?.amount)) &&
    Number(transaction.amount) > 0 &&
    typeof need?.title === "string";

  if (!isVerifiedTransaction) {
    return <Navigate to="/needs" replace />;
  }

  const completedAt = transaction.recordedAt || transaction.verifiedAt;
  const verifiedAt = completedAt
    ? new Date(completedAt)
    : null;
  const verifiedAtLabel =
    verifiedAt && !Number.isNaN(verifiedAt.getTime())
      ? new Intl.DateTimeFormat("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        }).format(verifiedAt)
      : "Just now";

  const copyCampaignLink = async () => {
    const shareUrl = new URL(need.sharePath || "/needs", window.location.origin);
    try {
      await navigator.clipboard.writeText(shareUrl.toString());
      setShareStatus("Campaign link copied.");
    } catch {
      setShareStatus("Could not copy the campaign link in this browser.");
    }
  };

  return (
    <div className="donation-success">
      <Navbar activeLink="needs" />
      <main>
        <section className="donation-success__hero">
          <div className="donation-success__hero-inner">
            <nav className="donation-success__breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <Icon>chevron_right</Icon>
              <Link to="/needs">Browse Needs</Link>
              <Icon>chevron_right</Icon>
              <span>{isDemoMode ? "Demo record" : "Donation confirmed"}</span>
            </nav>
            <div className="donation-success__hero-copy">
              <span className="donation-success__verified-pill">
                <Icon>{isTestMode || isDemoMode ? "science" : "verified"}</Icon>
                {isDemoMode
                  ? "DEMO · No payment made"
                  : isTestMode
                    ? "TEST MODE · Payment verified"
                    : "Payment verified"}
              </span>
              <h1>
                {isDemoMode
                  ? "Demo donation recorded."
                  : isTestMode
                    ? "Your test payment is verified."
                    : "Thank you for making a difference."}
              </h1>
              <p>
                {isDemoMode ? (
                  <>
                    A demo record of {formatINR(transaction.amount)} was saved
                    for <strong>{need.title}</strong>
                    {need.name ? <> at {need.name}</> : ""}. No payment was
                    made, and this is not a real donation.
                  </>
                ) : isTestMode ? (
                  <>
                    Razorpay verified your test payment of{" "}
                    {formatINR(transaction.amount)} for <strong>{need.title}</strong>
                    {need.name ? <> at {need.name}</> : ""}. No money was
                    charged because this used test credentials.
                  </>
                ) : (
                  <>
                    Your {formatINR(transaction.amount)} gift is confirmed for{" "}
                    <strong>{need.title}</strong>
                    {need.name ? <> at {need.name}</> : ""}. Your kindness matters.
                  </>
                )}
              </p>
            </div>
          </div>
        </section>

        <div className="donation-success__content">
          <div className="donation-success__main-column">
            <section className="donation-success__receipt" aria-labelledby="receipt-title">
              <div className="donation-success__receipt-heading">
                <div>
                  <span className="donation-success__eyebrow">Your contribution</span>
                  <h2 id="receipt-title">
                    {isDemoMode
                      ? "Demo record"
                      : isTestMode
                        ? "Test payment confirmation"
                        : "Payment confirmation"}
                  </h2>
                </div>
                <span className="donation-success__receipt-icon">
                  <Icon>receipt_long</Icon>
                </span>
              </div>

              <div className="donation-success__amount">
                <span>
                  {isDemoMode
                    ? "Demo amount · not paid"
                    : isTestMode
                      ? "Test payment amount"
                      : "Amount donated"}
                </span>
                <strong>{formatINR(transaction.amount)}</strong>
                <span
                  className={`donation-success__status${isTestMode || isDemoMode ? " is-test-mode" : ""}`}
                >
                  <Icon>{isTestMode || isDemoMode ? "science" : "check_circle"}</Icon>
                  {isDemoMode
                    ? "Saved · not paid"
                    : isTestMode
                      ? "Verified · no real funds moved"
                      : "Successfully verified"}
                </span>
              </div>

              <dl className="donation-success__details">
                <div>
                  <dt>Orphanage</dt>
                  <dd>{need.name || "Verified orphanage"}</dd>
                </div>
                <div>
                  <dt>Need supported</dt>
                  <dd>{need.title}</dd>
                </div>
                <div>
                  <dt>{isDemoMode ? "Recorded at" : "Verified at"}</dt>
                  <dd>{verifiedAtLabel}</dd>
                </div>
                <div>
                  <dt>Donation reference</dt>
                  <dd className="donation-success__reference">{transaction.donationId}</dd>
                </div>
                {!isDemoMode && (
                  <div>
                    <dt>{isTestMode ? "Razorpay test payment ID" : "Razorpay payment ID"}</dt>
                    <dd className="donation-success__reference">
                      {transaction.razorpayPaymentId}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="donation-success__receipt-actions">
                <button
                  type="button"
                  className="donation-success__button donation-success__button--primary"
                  onClick={() => window.print()}
                >
                  <Icon>print</Icon>
                  {isDemoMode
                    ? "Print demo record"
                    : isTestMode
                      ? "Print test confirmation"
                      : "Print payment confirmation"}
                </button>
                <Link
                  to="/donor-dashboard"
                  className="donation-success__button donation-success__button--secondary"
                >
                  <Icon>person</Icon>
                  Donor profile
                </Link>
              </div>
              <p className="donation-success__receipt-note">
                {isDemoMode
                  ? "Demo only. No payment was made, and this record is excluded from paid totals."
                  : isTestMode
                    ? "Test-mode confirmation only. No real money was moved; this is not a donation receipt."
                    : "This page confirms your payment; it is not an official tax receipt."}
              </p>
            </section>

            <section className="donation-success__timeline" aria-labelledby="next-steps-title">
              <div className="donation-success__section-heading">
                <div>
                  <span className="donation-success__eyebrow">Transparent giving</span>
                  <h2 id="next-steps-title">What happens next</h2>
                </div>
                <span className="donation-success__live-label">
                  <span />
                  {isDemoMode
                    ? "Demo only · not paid"
                    : isTestMode
                      ? "Test payment verified"
                      : "Payment recorded"}
                </span>
              </div>

              <ol className="donation-success__steps">
                <li className="is-complete">
                  <span className="donation-success__step-icon">
                    <Icon>check</Icon>
                  </span>
                  <div>
                    <div className="donation-success__step-title">
                      <strong>
                        {isDemoMode
                          ? "Demo record saved"
                          : isTestMode
                            ? "Test payment verified"
                            : "Payment verified"}
                      </strong>
                      <span>{isDemoMode ? "Not paid" : "Completed"}</span>
                    </div>
                    <p>
                      {isDemoMode
                        ? "No Razorpay payment was made. This DEMO database record is for prototype review only and does not count as a donation."
                        : isTestMode
                          ? "Razorpay verified this test payment. No real funds moved; the transaction is for development only."
                          : "Razorpay confirmed your payment and KindNest recorded this donation for the selected need."}
                    </p>
                  </div>
                </li>
                <li>
                  <span className="donation-success__step-icon">
                    <Icon>inventory_2</Icon>
                  </span>
                  <div>
                    <div className="donation-success__step-title">
                      <strong>Need fulfillment</strong>
                      <span>
                        {isDemoMode ? "Not started · demo" : isTestMode ? "Test only" : "Next"}
                      </span>
                    </div>
                    <p>
                      {isDemoMode || isTestMode
                        ? "A real donation must be completed before the orphanage receives funds or this need is updated."
                        : `The orphanage can now coordinate the support requested for ${need.title}. Updates will appear in your donor profile when they are available.`}
                    </p>
                  </div>
                </li>
                <li>
                  <span className="donation-success__step-icon">
                    <Icon>photo_camera</Icon>
                  </span>
                  <div>
                    <div className="donation-success__step-title">
                      <strong>Impact update</strong>
                      <span>When submitted</span>
                    </div>
                    <p>
                      Check your donor profile for any fulfillment notes or
                      supporting updates shared by the orphanage.
                    </p>
                  </div>
                </li>
              </ol>
            </section>
          </div>

          <aside className="donation-success__sidebar">
            <section className="donation-success__beneficiary">
              <div className="donation-success__beneficiary-image">
                {need.image ? (
                  <img src={need.image} alt="" />
                ) : (
                  <Icon>volunteer_activism</Icon>
                )}
              </div>
              <div className="donation-success__beneficiary-copy">
                <span className="donation-success__eyebrow">
                  {need.category || "Verified community need"}
                </span>
                <h2>{need.name || "Verified orphanage"}</h2>
                <h3>{need.title}</h3>
                {need.location && (
                  <p className="donation-success__location">
                    <Icon>location_on</Icon>
                    {need.location}
                  </p>
                )}
                {need.description && <p>{need.description}</p>}
              </div>
            </section>

            <section className="donation-success__share">
              <span className="donation-success__share-icon">
                <Icon>campaign</Icon>
              </span>
              <h2>Share the kindness</h2>
              <p>
                Invite others to learn about this need and support the orphanage.
              </p>
              <button
                type="button"
                className="donation-success__button donation-success__button--secondary"
                onClick={copyCampaignLink}
              >
                <Icon>content_copy</Icon>
                Copy campaign link
              </button>
              {shareStatus && (
                <p className="donation-success__share-status" role="status">
                  {shareStatus}
                </p>
              )}
            </section>

            <section className="donation-success__explore">
              <span className="donation-success__eyebrow">Keep kindness growing</span>
              <h2>There are more needs to support.</h2>
              <p>
                Explore verified requests from orphanages and choose a cause that
                matters to you.
              </p>
              <Link to="/needs" className="donation-success__explore-link">
                Browse community needs
                <Icon>arrow_forward</Icon>
              </Link>
            </section>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}
