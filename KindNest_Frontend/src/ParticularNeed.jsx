import { useEffect, useState } from "react";
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import { NEEDS } from "./needsData";
import {
  getAllNeeds,
  getSuccessfulDonationsByNeed,
  getSuccessfulDonationTotalByNeed,
  isDonationDemoMode,
  isDonationTestMode,
  startDonationCheckout,
} from "./api";
import { getNeedFulfillmentLabel, mapApiNeed } from "./needUtils";
import { formatINR } from "./currency";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { useAuth } from "./ContextApi/AuthContext";
import "./ParticularNeed.css";

const PRESET_AMOUNTS = [25, 50, 100, 250];
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function Icon({ children }) {
  return (
    <span className="material-symbols-outlined" aria-hidden="true">
      {children}
    </span>
  );
}

export default function ParticularNeed() {
  const { needId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { userId, accessToken, role, isAuthenticated } = useAuth();
  const routeNeed =
    location.state?.need?.id === needId ? location.state.need : null;
  const staticNeed = NEEDS.find((item) => item.id === needId);
  const [reloadKey, setReloadKey] = useState(0);
  const [apiNeedResult, setApiNeedResult] = useState(null);
  const [fundingResult, setFundingResult] = useState(null);
  const [amount, setAmount] = useState("50");
  const [isSubmittingDonation, setIsSubmittingDonation] = useState(false);
  const [donationError, setDonationError] = useState("");
  const isDonor = isAuthenticated && role === "DONOR";

  useEffect(() => {
    if (routeNeed || staticNeed) return undefined;

    const controller = new AbortController();

    getAllNeeds(controller.signal)
      .then((needs) => {
        const foundNeed = needs
          .map(mapApiNeed)
          .find((item) => item.id === needId);
        setApiNeedResult({
          needId,
          reloadKey,
          need: foundNeed || null,
          error: "",
        });
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setApiNeedResult({
            needId,
            reloadKey,
            need: null,
            error:
              error instanceof Error
                ? error.message
                : "Could not load this community need.",
          });
        }
      })

    return () => controller.abort();
  }, [needId, reloadKey, routeNeed, staticNeed]);

  useEffect(() => {
    if (!UUID_PATTERN.test(needId || "")) return undefined;

    const controller = new AbortController();

    Promise.allSettled([
      getSuccessfulDonationTotalByNeed(needId, {
        signal: controller.signal,
        accessToken,
      }),
      getSuccessfulDonationsByNeed(needId, accessToken, controller.signal),
    ]).then(([totalRes, donationsRes]) => {
      if (controller.signal.aborted) return;

      const donations =
        donationsRes.status === "fulfilled" && Array.isArray(donationsRes.value)
          ? donationsRes.value
          : null;
      const donorsCount = donations ? donations.length : null;
      const raisedFromDonations = donations
        ? donations.reduce((sum, d) => sum + (Number(d?.amount) || 0), 0)
        : null;

      if (totalRes.status === "fulfilled") {
        const raised =
          totalRes.value > 0 || raisedFromDonations === null
            ? totalRes.value
            : raisedFromDonations;
        setFundingResult({ needId, raised, donorsCount, error: "" });
      } else if (raisedFromDonations !== null) {
        setFundingResult({
          needId,
          raised: raisedFromDonations,
          donorsCount,
          error: "",
        });
      } else {
        setFundingResult({
          needId,
          raised: null,
          donorsCount: null,
          error:
            totalRes.reason instanceof Error
              ? totalRes.reason.message
              : "Could not load the verified donation total.",
        });
      }
    });

    return () => controller.abort();
  }, [needId, reloadKey, accessToken]);

  const currentApiNeedResult =
    apiNeedResult?.needId === needId && apiNeedResult?.reloadKey === reloadKey
      ? apiNeedResult
      : null;
  const apiNeed = currentApiNeedResult?.need || null;
  const loadError = currentApiNeedResult?.error || "";
  const isLoading = !routeNeed && !staticNeed && !currentApiNeedResult;
  const need = routeNeed || staticNeed || apiNeed;

  if (!need && isLoading) {
    return (
      <div className="particular-need">
        <Navbar activeLink="needs" />
        <main className="particular-need__main">
          <div className="particular-need__load-state" role="status">
            Loading community need…
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!need && loadError) {
    return (
      <div className="particular-need">
        <Navbar activeLink="needs" />
        <main className="particular-need__main">
          <div className="particular-need__load-state" role="alert">
            <p>Could not load this community need: {loadError}</p>
            <button type="button" onClick={() => setReloadKey((key) => key + 1)}>
              Try again
            </button>
            {" "}
            <Link to="/needs">Back to community needs</Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!need) {
    return <Navigate to="/needs" replace />;
  }

  const currentFundingResult =
    fundingResult?.needId === need.id ? fundingResult : null;
  const raised = currentFundingResult?.raised ?? need.raised;
  const donorsCount = currentFundingResult?.donorsCount ?? need.donors ?? 0;
  const fundingPercent =
    need.goal > 0
      ? Math.min(100, Math.max(0, Math.round((raised / need.goal) * 100)))
      : 0;
  const progressBarWidth = raised > 0 ? Math.max(fundingPercent, 2) : 0;
  const remaining = Math.max(need.goal - raised, 0);
  const handleDonation = async () => {
    setDonationError("");

    const donationAmount = Number(amount);
    if (!Number.isFinite(donationAmount) || donationAmount < 1) {
      setDonationError("Enter a donation amount of at least ₹1 (100 paise).");
      return;
    }

    if (!UUID_PATTERN.test(String(need.id || ""))) {
      setDonationError(
        "This sample need is not linked to a backend need UUID yet. Select a live need from Browse Needs."
      );
      return;
    }

    if (!isDonor || !userId || !accessToken) {
      setDonationError("Sign in with a donor account before making a donation.");
      return;
    }

    setIsSubmittingDonation(true);
    try {
      const transaction = await startDonationCheckout({
        donorId: userId,
        needId: need.id,
        amount: donationAmount,
        description: need.title,
        accessToken,
      });
      navigate("/donation-success", {
        state: {
          transaction,
          need: {
            id: need.id,
            title: need.title,
            name: need.name,
            description: need.description,
            image: need.image,
            location: need.location,
            category: need.categoryLabel,
            sharePath: `/needs/${encodeURIComponent(need.id)}`,
          },
        },
      });
    } catch (error) {
      setDonationError(
        error instanceof Error ? error.message : "Could not start your donation."
      );
    } finally {
      setIsSubmittingDonation(false);
    }
  };

  return (
    <div className="particular-need">
      <Navbar activeLink="needs" />
      <main className="particular-need__main">
        <div className="particular-need__container">
          <nav className="particular-need__breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <Icon>chevron_right</Icon>
            <Link to="/needs">Browse Needs</Link>
            <Icon>chevron_right</Icon>
            <span>{need.title}</span>
          </nav>

          <div className="particular-need__layout">
            <div className="particular-need__content">
              <figure className="particular-need__photo">
                <img
                  src={need.image}
                  alt={need.name ? `${need.title} at ${need.name}` : need.title}
                />
                <figcaption>
                  <Icon>verified</Icon>
                  Verified on-site request
                </figcaption>
                <div className="particular-need__photo-meta">
                  <span>{need.categoryLabel}</span>
                  <span>{getNeedFulfillmentLabel(need)}</span>
                </div>
              </figure>

              <section className="particular-need__section">
                <div className="particular-need__section-heading">
                  <span className="particular-need__accent" />
                  <h2>Why this need matters now</h2>
                </div>
                <p className="particular-need__description">{need.description}</p>
                <div className="particular-need__impact">
                  <article>
                    <Icon>{need.metric.icon}</Icon>
                    <strong>{need.metric.value}</strong>
                    <span>{need.metric.label}</span>
                  </article>
                  <article>
                    <Icon>volunteer_activism</Icon>
                    <strong>{donorsCount}</strong>
                    <span>Donors committed</span>
                  </article>
                  <article>
                    <Icon>category</Icon>
                    <strong>{need.category}</strong>
                    <span>{need.fulfillment === "goods" ? "In-kind goods" : "Direct funding"}</span>
                  </article>
                </div>
              </section>

              <section className="particular-need__section particular-need__budget">
                <div className="particular-need__section-heading">
                  <span className="particular-need__accent particular-need__accent--teal" />
                  <h2>Transparent campaign budget</h2>
                  <span className="particular-need__budget-badge">
                    <Icon>verified_user</Icon>
                    Verified goal
                  </span>
                </div>
                <div className="particular-need__budget-table">
                  <div className="particular-need__budget-row particular-need__budget-row--heading">
                    <span>Campaign summary</span>
                    <span>Amount</span>
                  </div>
                  <div className="particular-need__budget-row">
                    <span><Icon>paid</Icon>Funds raised to date</span>
                    <strong>{formatINR(raised)}</strong>
                  </div>
                  <div className="particular-need__budget-row">
                    <span><Icon>flag</Icon>Total campaign goal</span>
                    <strong>{formatINR(need.goal)}</strong>
                  </div>
                  <div className="particular-need__budget-row particular-need__budget-row--total">
                    <span>Remaining to fund</span>
                    <strong>{formatINR(remaining)}</strong>
                  </div>
                </div>
                <p className="particular-need__budget-note">
                  Contributions are tracked against this request&apos;s published goal.
                </p>
              </section>
            </div>

            <aside className="particular-need__sidebar">
              <section className="particular-need__donation-card">
                <div className="particular-need__status-row">
                  <span className="particular-need__urgency">
                    <Icon>{need.badge.icon}</Icon>
                    {need.badge.label}
                  </span>
                  <span className="particular-need__verified-label">
                    <Icon>verified</Icon>
                    Verified home
                  </span>
                </div>
                <h1>{need.title}</h1>
                {(need.name || need.location) && (
                  <div className="particular-need__organization">
                    {need.name && <span>{need.name}</span>}
                    {need.location && (
                      <span><Icon>location_on</Icon>{need.location}</span>
                    )}
                  </div>
                )}

                <div className="particular-need__funding">
                  <div className="particular-need__funding-values">
                    <span><strong>{formatINR(raised)}</strong> raised of {formatINR(need.goal)}</span>
                    <strong>{fundingPercent}%</strong>
                  </div>
                  <div
                    className="particular-need__progress"
                    role="progressbar"
                    aria-label="Campaign funding progress"
                    aria-valuenow={fundingPercent}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  >
                    <span style={{ width: `${progressBarWidth}%` }} />
                  </div>
                  <div className="particular-need__remaining">
                    <span>{formatINR(remaining)} remaining</span>
                    <span>{donorsCount} donors</span>
                  </div>
                  {currentFundingResult?.error && (
                    <p className="particular-need__donation-note" role="status">
                      Live donation totals are unavailable: {currentFundingResult.error}
                    </p>
                  )}
                </div>

                <fieldset className="particular-need__amount-picker">
                  <legend>Select a contribution</legend>
                  <div className="particular-need__presets">
                    {PRESET_AMOUNTS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        className={Number(amount) === preset ? "is-selected" : ""}
                        aria-pressed={Number(amount) === preset}
                        onClick={() => setAmount(String(preset))}
                      >
                        {formatINR(preset)}
                      </button>
                    ))}
                  </div>
                  <label className="particular-need__custom-amount">
                    <span>₹</span>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      aria-label="Custom contribution amount"
                      value={amount}
                      onChange={(event) => setAmount(event.target.value)}
                    />
                  </label>
                </fieldset>

                {isDonor ? (
                  <button
                    type="button"
                    className="particular-need__donate-button"
                    onClick={handleDonation}
                    disabled={isSubmittingDonation}
                  >
                    <Icon>favorite</Icon>
                    {isSubmittingDonation
                      ? isDonationTestMode()
                        ? "Opening Razorpay test checkout…"
                        : "Opening secure checkout…"
                      : isDonationTestMode()
                        ? "Open Razorpay test checkout"
                        : "Donate securely"}
                  </button>
                ) : (
                  <Link
                    className="particular-need__donate-button"
                    to={isAuthenticated ? "/login" : "/donor-registration"}
                    state={{ needId: need.id, amount: Number(amount) }}
                  >
                    <Icon>favorite</Icon>
                    {isAuthenticated ? "Sign in as a donor" : "Continue as a donor"}
                  </Link>
                )}
                {donationError && (
                  <p className="particular-need__donation-note" role="alert">
                    {donationError}
                  </p>
                )}
                <p className="particular-need__donation-note">
                  {isDonor
                    ? isDonationTestMode()
                      ? isDonationDemoMode()
                        ? "Prototype demo mode: if no test payment is made within 2 minutes, a DEMO record is saved. It is not paid."
                        : "Test mode: complete your payment in Razorpay test checkout. No real funds are charged."
                      : "Complete your payment in Razorpay secure checkout."
                    : "Sign in or register as a donor to support this request."}
                </p>
                <div className="particular-need__escrow">
                  <Icon>shield_lock</Icon>
                  <span>
                    <strong>Transparent giving</strong>
                    Campaign totals and supporter counts are shown above.
                  </span>
                </div>
              </section>

              <section className="particular-need__backing">
                <h2><Icon>favorite</Icon> Community backing</h2>
                <p>
                  <strong>{donorsCount} supporters</strong> have already contributed
                  to this {need.category.toLowerCase()} request.
                </p>
                <div className="particular-need__backing-bar">
                  <span style={{ width: `${progressBarWidth}%` }} />
                </div>
                <Link to="/needs">Explore other community needs <Icon>arrow_forward</Icon></Link>
              </section>

              {(need.name || need.location) && (
                <section className="particular-need__home-card">
                  <h2>{need.name}</h2>
                  {need.location && (
                    <p><Icon>location_on</Icon>{need.location}</p>
                  )}
                  <p><Icon>verified</Icon>Verified community partner</p>
                  <Link to="/sanctuaries">Explore verified homes <Icon>arrow_forward</Icon></Link>
                </section>
              )}
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
