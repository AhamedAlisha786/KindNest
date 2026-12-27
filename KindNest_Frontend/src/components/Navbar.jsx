import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../ContextApi/AuthContext";
import brandLogo from "../assets/kindnest-logo.jpg";
import "./Navbar.css";

function Icon({ name }) {
  return (
    <span className="material-symbols-outlined" aria-hidden="true">
      {name}
    </span>
  );
}

const PUBLIC_NAV_LINKS = [
  { label: "Home", to: "/", key: "home" },
  { label: "Browse Needs", to: "/needs", key: "needs" },
  { label: "Verified Homes", to: "/sanctuaries", key: "sanctuaries" },
  { label: "How It Works", to: "/how-it-works", key: "how-it-works" },
];

const ORPHANAGE_PORTAL_LINK = {
  label: "Orphanage Portal",
  to: "/orphanagePortal",
  key: "portal",
};

const ADMIN_DASHBOARD_LINK = {
  label: "Admin",
  to: "/admin-verification",
  key: "admin",
};

const DONOR_DASHBOARD_LINK = {
  label: "Dashboard",
  to: "/donor-dashboard",
  key: "dashboard",
};

export default function Navbar({
  activeLink = "",
  brandName = "KindNest",
  profileSrc,
  avatarInitial = "G",
  showVerifiedBadge = false,
  hasNotification = false,
  showMessages = true,
  donateHref = "/needs",
  onSearchClick,
  onNotifClick,
  onAvatarClick,
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { role, isAuthenticated, donorProfile, logout } = useAuth();
  const isOrphanage = isAuthenticated && role === "ORPHANAGE";
  const isDonor = isAuthenticated && role === "DONOR";
  const isAdmin = isAuthenticated && role === "ADMIN";
  const donorInitials = `${donorProfile?.firstName?.trim().charAt(0) || ""}${
    donorProfile?.lastName?.trim().charAt(0) || ""
  }`;
  const resolvedAvatarInitial = isDonor
    ? donorInitials || "D"
    : avatarInitial;
  const navLinks = isOrphanage
    ? [PUBLIC_NAV_LINKS[0], ORPHANAGE_PORTAL_LINK, PUBLIC_NAV_LINKS[3]]
    : isDonor
      ? [
          PUBLIC_NAV_LINKS[0],
          DONOR_DASHBOARD_LINK,
          ...PUBLIC_NAV_LINKS.slice(1),
        ]
      : isAdmin
        ? [PUBLIC_NAV_LINKS[0], ADMIN_DASHBOARD_LINK]
        : PUBLIC_NAV_LINKS;
  const currentLink =
    navLinks.find(({ to }) => to === location.pathname)?.key || activeLink;

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isMenuOpen]);

  const avatarContent = isDonor ? (
    <span>{resolvedAvatarInitial}</span>
  ) : profileSrc ? (
    <img src={profileSrc} alt="" className="kn-site-avatar__image" />
  ) : (
    <span>{resolvedAvatarInitial}</span>
  );

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    navigate("/");
  };

  return (
    <header className="kn-site-header">
      <div className="kn-site-header__inner">
        <Link
          to="/"
          className="kn-site-brand"
          aria-label={`${brandName} home`}
          onClick={() => setIsMenuOpen(false)}
        >
          <span className="kn-site-brand__logo-wrap" aria-hidden="true">
            <img src={brandLogo} alt="" className="kn-site-brand__logo" />
          </span>
          <span className="kn-site-brand__name" aria-label={brandName}>
            <span>Kind</span>
            <span className="kn-site-brand__name-accent">Nest</span>
          </span>
        </Link>

        <nav
          id="kindnest-primary-navigation"
          className={`kn-site-nav${isMenuOpen ? " is-open" : ""}`}
          aria-label="Primary navigation"
        >
          {navLinks.map(({ label, to, key }) => (
            <Link
              key={key}
              to={to}
              className={`kn-site-nav__link${currentLink === key ? " is-active" : ""}`}
              aria-current={currentLink === key ? "page" : undefined}
              onClick={() => setIsMenuOpen(false)}
            >
              {label}
            </Link>
          ))}
          {!isAuthenticated && (
            <Link
              to="/donor-registration"
              className="kn-site-nav__donate"
              onClick={() => setIsMenuOpen(false)}
            >
              Become a Donor
            </Link>
          )}
        </nav>

        <div className="kn-site-actions">
          {!isOrphanage && showVerifiedBadge && (
            <span className="kn-site-verified">
              <Icon name="verified" />
              Verified Orphanage Portal
            </span>
          )}

          {!isOrphanage && (onSearchClick ? (
            <button
              type="button"
              aria-label="Search"
              className="kn-site-icon-button"
              onClick={onSearchClick}
            >
              <Icon name="search" />
            </button>
          ) : (
            <Link
              to="/needs"
              aria-label="Browse and search needs"
              className="kn-site-icon-button"
            >
              <Icon name="search" />
            </Link>
          ))}

          {!isOrphanage && onNotifClick && (
            <button
              type="button"
              aria-label="Notifications"
              className="kn-site-icon-button kn-site-notifications"
              onClick={onNotifClick}
            >
              <Icon name="notifications" />
              {hasNotification && (
                <span className="kn-site-notification-dot" aria-hidden="true" />
              )}
            </button>
          )}

          {isDonor && showMessages && (
            <Link
              to="/donor-messages"
              aria-label="Messages"
              aria-current={
                location.pathname.startsWith("/donor-messages")
                  ? "page"
                  : undefined
              }
              className={`kn-site-icon-button kn-site-messages${
                location.pathname.startsWith("/donor-messages")
                  ? " is-active"
                  : ""
              }`}
              onClick={() => setIsMenuOpen(false)}
            >
              <Icon name="mail" />
              <span>Messages</span>
            </Link>
          )}

          {!isAuthenticated && (
            <>
              <Link to="/login" className="kn-site-login">
                <Icon name="login" />
                Log in
              </Link>
              <Link to={donateHref} className="kn-site-donate">
                Donate Now
              </Link>
            </>
          )}

          {(isDonor || isOrphanage) && onAvatarClick ? (
            <button
              type="button"
              className="kn-site-avatar"
              aria-label={`Account: ${avatarInitial}`}
              onClick={onAvatarClick}
            >
              {avatarContent}
            </button>
          ) : isDonor || isOrphanage ? (
            <span className="kn-site-avatar" role="img" aria-label="Signed-in account">
              {avatarContent}
            </span>
          ) : null}

          {isAuthenticated && (
            <button
              type="button"
              className="kn-site-icon-button kn-site-signout"
              aria-label="Sign out"
              title="Sign out"
              onClick={handleLogout}
            >
              <Icon name="logout" />
            </button>
          )}

          <button
            type="button"
            className="kn-site-menu-toggle"
            aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-controls="kindnest-primary-navigation"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <Icon name={isMenuOpen ? "close" : "menu"} />
          </button>
        </div>
      </div>
    </header>
  );
}
