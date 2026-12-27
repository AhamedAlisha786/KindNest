import { useEffect, useState } from "react";
import "./Home.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ChatbotWidget from "./components/ChatBot";
import { useNavigate } from "react-router-dom";
import { getAllOrphanages, getTotalChildrenInCare } from "./api";


const PROFILE_URL =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuCnlgsNk2EiiWVpfe82q5X02iGU0fBxXz9Fb9B8F38a4H-jcSVpAHrVf5uDIV1Q46JvICvzwuhpSxPu8vA-NFV-TivbkbrfAP8IYDrGwtDrJODJRgLVNFB6XLIKoHZiL44L1l3YcyP50d5In_3Ozi_EMq6XKqJ65FAM_YXo9atLkeQy6sLW1TLzQ-ojDAM1DlXC2MwwVTB0EuPzXbPXOMz7srgCneIAcme-wukr_8uMb_GFwxb83rMK";

const HERO_IMG =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuC-ON9_hiwLms2DNNGk7-ra1zdwMxPG93njUCbe6Q6XfLU7xDQMfCiNGMXS1FXhlg8YO373xF4fD2L3pLfj6kO39gcCMX31gYhaIBGsaFgVUzkzhjaRLCRrTZT-8Q56J_rTqzhXJ535HHSdhUukKOCelG-BsJ0NsPDu3E0TAKN4iD4cZ8ZGJQgJXBzNWXOr1sKNQsWFuunQJ4NtOdL3fb4OrRn49fCQKbVpOn-i1uLe8fTLMGclvG0j";

/* ---------- Reusable small components ---------- */

const Icon = ({ name, className = "", style }) => (
  <span className={`material-symbols-outlined ${className}`} style={style}>
    {name}
  </span>
);

const MetricCard = ({
  icon,
  iconBg,
  iconColor,
  badge,
  badgeBg,
  badgeColor,
  value,
  label,
  error,
}) => (
  <div className="metric-card">
    <div className="metric-card__top">
      <span className="metric-card__icon" style={{ background: iconBg, color: iconColor }}>
        <Icon name={icon} />
      </span>
      <span className="metric-card__badge" style={{ background: badgeBg, color: badgeColor }}>
        {badge}
      </span>
    </div>
    <div>
      <h3 className="metric-card__value">{value}</h3>
      <p className="metric-card__label">{label}</p>
      {error && (
        <p className="metric-card__error" role="status">
          Could not load total: {error}
        </p>
      )}
    </div>
  </div>
);

const StepCard = ({ number, numberBg, numberColor, icon, iconColor, title, description, footIcon, footLabel }) => (
  <div className="step-card">
    <div className="step-card__top">
      <span className="step-card__number" style={{ background: numberBg, color: numberColor }}>
        {number}
      </span>
      <Icon name={icon} className="step-card__icon" style={{ color: iconColor }} />
    </div>
    <div>
      <h3 className="step-card__title">{title}</h3>
      <p className="step-card__desc">{description}</p>
    </div>
    <div className="step-card__foot">
      <Icon name={footIcon} className="icon-md" style={{ color: iconColor }} />
      <span>{footLabel}</span>
    </div>
  </div>
);

const TrustBadge = ({ icon, iconBg, iconColor, title, sub, subColor, desc }) => (
  <div className="trust-badge">
    <div className="trust-badge__icon" style={{ background: iconBg, color: iconColor }}>
      <Icon name={icon} className="icon-lg" />
    </div>
    <div>
      <p className="trust-badge__title">{title}</p>
      <p className="trust-badge__sub" style={{ color: subColor }}>
        {sub}
      </p>
      <p className="trust-badge__desc">{desc}</p>
    </div>
  </div>
);

/* ---------- Main Page ---------- */

export default function Home() {
  const navigate = useNavigate();
  const [childrenCount, setChildrenCount] = useState(null);
  const [childrenCountError, setChildrenCountError] = useState("");
  const [registeredHomesCount, setRegisteredHomesCount] = useState(null);
  const [registeredHomesError, setRegisteredHomesError] = useState("");

  useEffect(() => {
    let isCurrent = true;

    getAllOrphanages()
      .then((orphanages) => {
        if (isCurrent) setRegisteredHomesCount(orphanages.length);
      })
      .catch((error) => {
        if (isCurrent) {
          setRegisteredHomesError(
            error.message || "Could not load registered homes."
          );
        }
      });

    getTotalChildrenInCare()
      .then((count) => {
        if (isCurrent) setChildrenCount(count);
      })
      .catch((error) => {
        if (isCurrent) {
          setChildrenCountError(
            error.message || "Could not load children in care total."
          );
        }
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  return (
    <div className="kn-root">
      <Navbar
        activeLink="home"
        profileSrc={PROFILE_URL}
        hasNotification
      />

      <main className="kn-main kn-home-main">
        {/* Hero */}
        <section className="kn-hero kn-home-hero">
          <div className="kn-hero__blob kn-hero__blob--1" />
          <div className="kn-hero__blob kn-hero__blob--2" />
          <div className="kn-hero__inner">
            <div className="kn-hero__grid">
              <div className="kn-hero__left">
                <div className="kn-pill">
                  <Icon name="verified" className="icon-sm filled" />
                  <span aria-live="polite">
                    {registeredHomesError
                      ? "Registered home count unavailable"
                      : registeredHomesCount === null
                        ? "Loading registered homes…"
                        : `${registeredHomesCount.toLocaleString()} Registered Homes in the directory`}
                  </span>
                </div>
                <h1 className="kn-hero__title">
                  Connecting Hearts <span className="kn-text-primary">Directly to Homes</span> That Need Them.
                </h1>
                <p className="kn-hero__desc">
                  Discover children&apos;s homes, review the needs they share, and choose how you would like to help.
                  KindNest brings giving and community care together in one place.
                </p>
                <div className="kn-hero__actions">
                  <button className="kn-btn kn-btn--primary" onClick={() => navigate("/needs")}>
                    <span>Browse Urgent Needs</span>
                    <Icon name="arrow_forward" className="icon-lg" />
                  </button>
                  <button className="kn-btn kn-btn--secondary" onClick={() => navigate("/orphanage-registration")}>
                    <Icon name="domain_add" className="icon-lg" />
                    <span>Register Your Orphanage</span>
                  </button>
                </div>
                <div className="kn-hero__trust">
                  <div className="kn-hero__trust-item">
                    <Icon name="check_circle" className="icon-md kn-text-tertiary" />
                    <span>Browse requests with clear details</span>
                  </div>
                  <div className="kn-hero__trust-item">
                    <Icon name="check_circle" className="icon-md kn-text-tertiary" />
                    <span>Review available updates</span>
                  </div>
                </div>
              </div>

              <div className="kn-hero__right">
                <div className="kn-hero__photo-wrap">
                  <img className="kn-hero__photo" src={HERO_IMG} alt="Children reading together" />
                  <div className="kn-hero__photo-gradient" />
                  <div className="kn-hero__floating-pill">
                    <div className="kn-hero__floating-pill-left">
                      <div className="kn-hero__floating-pill-icon">
                        <Icon name="volunteer_activism" className="icon-lg" />
                      </div>
                      <div>
                        <p className="kn-hero__floating-pill-title">
                          Verified Child Care Support
                        </p>
                        <p className="kn-hero__floating-pill-sub">
                          Community support · Home profile
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="kn-hero__badge">
                    <div className="kn-hero__badge-icon">
                      <Icon name="shield_person" className="icon-lg" />
                    </div>
                    <div>
                      <p className="kn-hero__badge-title">Explore home profiles</p>
                      <p className="kn-hero__badge-sub">Learn about the community</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Metrics */}
        <section className="kn-metrics">
          <div className="kn-metrics__grid">
            <MetricCard
              icon="child_care"
              iconBg="var(--primary-fixed)"
              iconColor="var(--on-primary-fixed)"
              badge={
                childrenCountError
                  ? "Unavailable"
                  : childrenCount === null
                    ? "Loading"
                    : "Live total"
              }
              badgeBg={
                childrenCountError
                  ? "var(--surface-container)"
                  : "rgba(78,222,163,0.3)"
              }
              badgeColor={
                childrenCountError
                  ? "var(--on-surface-variant)"
                  : "var(--tertiary)"
              }
              value={
                childrenCountError
                  ? "Unavailable"
                  : childrenCount === null
                    ? "Loading…"
                    : childrenCount.toLocaleString()
              }
              label="Children Supported"
              error={childrenCountError}
            />
            <MetricCard
              icon="account_balance_wallet"
              iconBg="var(--secondary-container)"
              iconColor="var(--on-secondary-container)"
              badge="Open requests"
              badgeBg="rgba(160,240,240,0.3)"
              badgeColor="var(--secondary)"
              value="Needs"
              label="Browse requests shared by homes"
            />
            <MetricCard
              icon="fact_check"
              iconBg="var(--tertiary-fixed)"
              iconColor="var(--on-tertiary-fixed)"
              badge="Community directory"
              badgeBg="var(--surface-container)"
              badgeColor="var(--on-surface-variant)"
              value="Homes"
              label="Learn about participating homes"
            />
            <MetricCard
              icon="local_shipping"
              iconBg="var(--surface-container-highest)"
              iconColor="var(--on-surface)"
              badge="Choose how to help"
              badgeBg="rgba(78,222,163,0.3)"
              badgeColor="var(--tertiary)"
              value="Goods & funds"
              label="Support a need in a way that works for you"
            />
          </div>
        </section>

        {/* Urgent Needs */}
        <section className="kn-needs">
          <div className="kn-needs__header">
            <div>
              <div className="kn-needs__flag">
                <span className="kn-needs__flag-dot" />
                <span>Community requests</span>
              </div>
              <h2 className="kn-section-title">Needs shared by children's homes</h2>
              <p className="kn-section-desc">
                Explore current requests from participating homes. Details and availability are shown on each request.
              </p>
            </div>
            <button className="kn-view-all" onClick={() => navigate("/needs")}>
              <span>Browse All Needs</span>
              <Icon name="arrow_forward" className="icon-md" />
            </button>
          </div>

          <div className="kn-needs__grid kn-home-needs-cta">
            <div>
              <h3>See the current requests</h3>
              <p>Browse the needs homes have shared and choose one that matters to you.</p>
            </div>
            <button className="kn-btn kn-btn--primary" onClick={() => navigate("/needs")}>
              Browse available needs
              <Icon name="arrow_forward" className="icon-lg" />
            </button>
          </div>
        </section>

        {/* How It Works */}
        <section className="kn-how">
          <div className="kn-how__inner">
            <div className="kn-how__header">
              <span className="kn-how__eyebrow">Getting started</span>
              <h2 className="kn-section-title kn-how__title">How KindNest works</h2>
              <p className="kn-section-desc kn-how__desc">
                Browse home profiles and requests, then use the information on each page to decide how you would like to help.
              </p>
            </div>

            <div className="kn-how__grid">
              <StepCard
                number="01"
                numberBg="var(--tertiary-fixed)"
                numberColor="var(--on-tertiary-fixed)"
                icon="verified_user"
                iconColor="var(--tertiary)"
                title="Explore home profiles"
                description="Learn about participating homes and review the information they share with the community."
                footIcon="fact_check"
                footLabel="Profile information"
              />
              <StepCard
                number="02"
                numberBg="var(--primary-fixed)"
                numberColor="var(--on-primary-fixed)"
                icon="handshake"
                iconColor="var(--primary)"
                title="Choose Specific Need"
                description="Back concrete items—from dental checkups and text modules to staple grains. You can fund monetary targets or sponsor bulk item drop-offs via direct invoice."
                footIcon="receipt_long"
                footLabel="Review request details"
              />
              <StepCard
                number="03"
                numberBg="var(--secondary-container)"
                numberColor="var(--on-secondary-container)"
                icon="photo_camera"
                iconColor="var(--secondary)"
                title="Check for updates"
                description="Follow supported requests and review updates that participating homes make available in your account."
                footIcon="schedule_send"
                footLabel="Follow updates in your account"
              />
            </div>
          </div>
        </section>

        {/* Dual Pathway Banner */}
        <section className="kn-dual">
          <div className="kn-dual__grid">
            <div className="kn-dual__card kn-dual__card--secondary">
              <div className="kn-dual__blob" />
              <div className="kn-dual__content">
                <div className="kn-dual__icon-wrap">
                  <Icon name="home_work" className="icon-xl kn-dual__icon" />
                </div>
                <span className="kn-dual__eyebrow">Shelter Administration</span>
                <h3 className="kn-dual__title">Are You a Licensed Children&apos;s Home?</h3>
                <p className="kn-dual__desc">
                  Create a home profile, share current needs, and connect with people who want to help.
                </p>
              </div>
              <div className="kn-dual__actions">
                <button className="kn-dual__btn-solid kn-dual__btn-solid--secondary" onClick={() => navigate("/orphanage-registration")}>
                  Begin Shelter Intake
                </button>
                  <button type="button" onClick={() => navigate("/how-it-works")} className="kn-dual__btn-link kn-dual__btn-link--secondary">
                  <span>Read Audit Standards</span>
                  <Icon name="arrow_forward" className="icon-md" />
                  </button>
              </div>
            </div>

            <div className="kn-dual__card kn-dual__card--primary">
              <div className="kn-dual__blob" />
              <div className="kn-dual__content">
                <div className="kn-dual__icon-wrap">
                  <Icon name="nest_cam_stand" className="icon-xl kn-dual__icon" />
                </div>
                <span className="kn-dual__eyebrow">KindNest Circle</span>
                <h3 className="kn-dual__title">Sponsor Monthly Stability</h3>
                <p className="kn-dual__desc">
                  Create sustained resilience for urgent medical emergencies, seasonal heating reserves, and
                  continuous nutrition staples with recurring nest memberships.
                </p>
              </div>
              <div className="kn-dual__actions">
                <button className="kn-dual__btn-solid kn-dual__btn-solid--primary" onClick={() => navigate("/donor-registration")}>
                  Join the KindNest Circle
                </button>
                <button type="button" onClick={() => navigate("/needs")} className="kn-dual__btn-link kn-dual__btn-link--primary">
                  <span>View 2024 Annual Ledger</span>
                  <Icon name="arrow_forward" className="icon-md" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Transparency Showcase */}
        <section className="kn-trust">
          <div className="kn-trust__panel">
            <div className="kn-trust__grid">
              <div className="kn-trust__left">
                <div className="kn-trust__flag">
                  <Icon name="security" className="icon-sm" />
                  <span>Clear request information</span>
                </div>
                <h2 className="kn-section-title kn-trust__title">Audited Financial Integrity</h2>
                <p className="kn-trust__desc">
                  Review the information provided with each request before you contribute. Your account keeps
                  a record of supported needs and available updates.
                </p>
                <div className="kn-trust__list">
                  <div className="kn-trust__list-item">
                    <Icon name="check_circle" className="icon-md kn-text-tertiary" />
                    <div>
                      <p className="kn-trust__list-title">Request details</p>
                      <p className="kn-trust__list-desc">
                        Check the purpose, amount, and supporting information on each request.
                      </p>
                    </div>
                  </div>
                  <div className="kn-trust__list-item">
                    <Icon name="check_circle" className="icon-md kn-text-tertiary" />
                    <div>
                      <p className="kn-trust__list-title">Account history</p>
                      <p className="kn-trust__list-desc">
                        Sign in to review your giving and updates made available by participating homes.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="kn-trust__right">
                <TrustBadge
                  icon="verified"
                  iconBg="rgba(78,222,163,0.3)"
                  iconColor="var(--tertiary)"
                  title="Browse needs"
                  sub="Explore current requests"
                  subColor="var(--tertiary)"
                  desc="Review information shared by participating homes."
                />
                <TrustBadge
                  icon="star"
                  iconBg="var(--primary-fixed)"
                  iconColor="var(--primary)"
                  title="Home profiles"
                  sub="Learn about the community"
                  subColor="var(--primary)"
                  desc="Explore registered homes and the details they provide."
                />
                <TrustBadge
                  icon="policy"
                  iconBg="var(--secondary-container)"
                  iconColor="var(--secondary)"
                  title="Giving records"
                  sub="Keep track of your support"
                  subColor="var(--secondary)"
                  desc="Your account can help you revisit supported requests and available updates."
                />
                <TrustBadge
                  icon="health_and_safety"
                  iconBg="var(--surface-container-highest)"
                  iconColor="var(--on-surface)"
                  title="Learn how it works"
                  sub="Understand the process"
                  subColor="var(--on-surface)"
                  desc="See the steps for donors and children's homes."
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <ChatbotWidget />
    </div>
  );
}
