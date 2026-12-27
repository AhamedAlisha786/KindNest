
import { Link } from "react-router-dom";
import "./Footer.css";

const Footer = () => {
  return (
    <footer className="kn-footer">
      <div className="kn-footer__inner">

        {/* Verification Banner */}
        <div className="kn-footer__banner">
          <div className="kn-footer__banner-left">
            <span className="material-symbols-outlined kn-footer__icon">
              verified_user
            </span>

            <div>
              <p className="kn-footer__banner-title">
                Giving with clear information
              </p>
              <p className="kn-footer__banner-desc">
                Review home profiles and request details before deciding how to help.
              </p>
            </div>
          </div>

          <div className="kn-footer__banner-badge">
            <span className="material-symbols-outlined">check_circle</span>
            KindNest community
          </div>
        </div>

        {/* Footer Columns */}
        <div className="kn-footer__grid">

          {/* Brand */}
          <div>
            <h3 className="kn-footer__brand-name">KindNest</h3>
            <p className="kn-footer__brand-desc">
              Helping people discover community needs and support participating children&apos;s homes.
            </p>
          </div>

          {/* Trust Links */}
          <div>
            <h4 className="kn-footer__col-title">
              Trust &amp; Governance
            </h4>
            <ul className="kn-footer__list">
              <li><Link to="/how-it-works">How it works</Link></li>
              <li><Link to="/sanctuaries">Browse children&apos;s homes</Link></li>
            </ul>
          </div>

          {/* Programs */}
          <div>
            <h4 className="kn-footer__col-title">
              Programs &amp; Portals
            </h4>
            <ul className="kn-footer__list">
              <li><Link to="/needs">Browse needs</Link></li>
              <li><Link to="/login">Sign in</Link></li>
              <li><Link to="/orphanage-registration">Register a home</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="kn-footer__col-title">Direct Support</h4>
            <p className="kn-footer__col-text">
              Questions about a verified project?
            </p>
              <Link to="/account-recovery" className="kn-footer__contact-btn">
              Account help
            </Link>
          </div>
        </div>

        {/* Copyright */}
        <div className="kn-footer__bottom">
          <p>
            © {new Date().getFullYear()} KindNest Foundation.
            All rights reserved.
          </p>

          <div className="kn-footer__bottom-links">
            <Link to="/how-it-works">How it works</Link>
            <Link to="/needs">Browse needs</Link>
            <Link to="/login">Account</Link>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
