import { useState } from "react";
import './Login.css';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authenticateUser, getGoogleOAuthLoginUrl } from "./api";
import { useAuth } from "./ContextApi/AuthContext";
const roleData = {
  donor: {
    icon: "favorite",
    text: "Find requests to support and keep up with available updates from participating homes.",
    color: "red",
    registrationPath: "/donor-registration",
    backendRole: "DONOR",
  },
  Orphanage: {
    icon: "home_work",
    text: "Manage registered residential wishlists, bulk pantry intakes, and publish urgent supply calls.",
    color: "teal",
    registrationPath: "/orphanage-registration",
    backendRole: "ORPHANAGE",
  },
  volunteer: {
    icon: "local_shipping",
    text: "Access manifests, live dispatch routing, custody scanning, and cold-chain proof of delivery.",
    color: "green",
    backendRole: null,
  },
};

function GoogleIcon() {
  return (
    <svg className="social-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
        fill="#4285F4"
      />
      <path
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.15C3.25 21.36 7.33 24 12 24z"
        fill="#34A853"
      />
      <path
        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.58H1.26C.46 8.16 0 9.94 0 12s.46 3.84 1.26 5.42l4.02-3.15z"
        fill="#FBBC05"
      />
      <path
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.25 2.64 1.26 6.58l4.02 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
        fill="#EA4335"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg className="social-icon apple-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83ZM15.97 6.38c.62-.75 1.04-1.8.93-2.85-.9.04-1.99.6-2.61 1.35-.55.63-.99 1.66-.86 2.68 1 .08 1.95-.51 2.54-1.18Z" />
    </svg>
  );
}

export default function App() {
  const [role, setRole] = useState("donor");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isGoogleRedirecting, setIsGoogleRedirecting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const activeRole = roleData[role];

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    if (!activeRole.backendRole) {
      setErrorMessage("Volunteer login is not available yet.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const credentials = {
      email: formData.get("email").trim(),
      password: formData.get("password"),
    };
    const rememberMe = formData.get("rememberMe") === "on";

    setIsSubmitting(true);

    try {
      const { accessToken, refreshToken, userId } =
        await authenticateUser(credentials, activeRole.backendRole);
      login({
        role: activeRole.backendRole,
        accessToken,
        refreshToken,
        userId,
        rememberMe,
      });

      const requestedPath = location.state?.from?.pathname;
      const safeRequestedPath =
        typeof requestedPath === "string" &&
        requestedPath.startsWith("/") &&
        !requestedPath.startsWith("//")
          ? `${requestedPath}${location.state.from.search || ""}${location.state.from.hash || ""}`
          : null;
      navigate(
        safeRequestedPath ||
          (role === "donor" ? "/donor-dashboard" : "/orphanagePortal"),
        { replace: true }
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to log in. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = () => {
    setErrorMessage("");
    if (!activeRole.backendRole) {
      setErrorMessage("Google sign-in is available for donors and orphanages.");
      return;
    }

    setIsGoogleRedirecting(true);
    window.location.assign(getGoogleOAuthLoginUrl(activeRole.backendRole));
  };

  return (
    <main className="kindnest-login-page">
      <div className="ambient-glow glow-top-left" />
      <div className="ambient-glow glow-bottom-left" />
      <div className="ambient-glow glow-bottom-right" />

      <section className="login-card">
        <header className="card-header">
          <div className="brand-mark">
            <span className="material-symbols-outlined filled">
              volunteer_activism
            </span>
          </div>

          <div className="verified-badge">
            <span className="material-symbols-outlined">verified_user</span>
            <span>KindNest Community</span>
          </div>

          <h1>Welcome Back</h1>

          <p>
            Sign in to access your direct-giving portal, shelter management, or
            volunteer dispatches.
          </p>
        </header>

        <div className="portal-section">
          <label>Select Your Access Portal</label>

          <div className="role-selector">
            {Object.keys(roleData).map((item) => (
              <button
                key={item}
                type="button"
                className={role === item ? "role-button active" : "role-button"}
                onClick={() => setRole(item)}
              >
                {item === "volunteer"
                  ? "Volunteer"
                  : item.charAt(0).toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>

          <div className={`role-hint ${activeRole.color}`}>
            <span className="material-symbols-outlined">
              {activeRole.icon}
            </span>
            <p>{activeRole.text}</p>
          </div>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="field-group">
            <label htmlFor="email">Work or Personal Email</label>

            <div className="input-wrapper">
              <span className="material-symbols-outlined input-icon">mail</span>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="name@organization.org"
                required
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="password">Password</label>

            <div className="input-wrapper">
              <span className="material-symbols-outlined input-icon">lock</span>

              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••••••"
                required
              />

              <button
                className="password-toggle"
                type="button"
                aria-label="Toggle password visibility"
                onClick={() => setShowPassword(!showPassword)}
              >
                <span className="material-symbols-outlined">
                  {showPassword ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
          </div>

          <div className="remember-row">
            <label className="remember-label">
              <input type="checkbox" name="rememberMe" defaultChecked />
              <span>Remember me for 30 days</span>
            </label>

            <button type="button" onClick={() => navigate('/account-recovery')}>
              Forgot Password?
            </button>
          </div>

          <button className="primary-button" type="submit" disabled={isSubmitting}>
            <span>{isSubmitting ? "Signing In..." : "Sign In to KindNest"}</span>
            <span className="material-symbols-outlined">arrow_forward</span>
          </button>

          {errorMessage && (
            <p className="login-error" role="alert">
              {errorMessage}
            </p>
          )}
        </form>

        <div className="separator">
          <span />
          <p>Or continue with</p>
          <span />
        </div>

        <div className="social-buttons">
          <button
            type="button"
            className="social-button"
            onClick={handleGoogleLogin}
            disabled={isGoogleRedirecting}
          >
            <GoogleIcon />
            <span>{isGoogleRedirecting ? "Opening Google..." : "Google"}</span>
          </button>

          <button type="button" className="social-button">
            <AppleIcon />
            <span>Apple ID</span>
          </button>
        </div>

        <div className="registration-footer">
          <p>
            Don't have an account?{" "}
            {activeRole.registrationPath ? (
              <Link to={activeRole.registrationPath}>
                Register as {role.charAt(0).toUpperCase() + role.slice(1)}
              </Link>
            ) : (
              <span>Volunteer registration is coming soon.</span>
            )}
          </p>
        </div>
      </section>

      <footer className="trust-footer">
        <div>
          <span className="material-symbols-outlined">lock</span>
          <span>256-bit SSL Encrypted</span>
        </div>

        <i>•</i>

        <div>
          <span className="material-symbols-outlined">gavel</span>
          <span>Community support for children&apos;s homes</span>
        </div>
      </footer>
    </main>
  );
}
