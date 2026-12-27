import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { authenticateAdmin } from "./api";
import { useAuth } from "./ContextApi/AuthContext";
import "./AdminLoginPage.css";

const AdminLoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    const formData = new FormData(event.currentTarget);
    const credentials = {
      email: formData.get("email").trim(),
      password: formData.get("password"),
    };

    setIsSubmitting(true);

    try {
      const { accessToken, refreshToken } = await authenticateAdmin(credentials);
      login({
        role: "ADMIN",
        accessToken,
        refreshToken,
        rememberMe: formData.get("rememberMe") === "on",
      });
      const requestedPath = location.state?.from?.pathname;
      const safeRequestedPath =
        typeof requestedPath === "string" &&
        requestedPath.startsWith("/") &&
        !requestedPath.startsWith("//")
          ? `${requestedPath}${location.state.from.search || ""}${location.state.from.hash || ""}`
          : null;
      navigate(safeRequestedPath || "/admin-verification", { replace: true });
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to log in. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="admin-login-shell">
      <div className="admin-login-glow admin-login-glow--warm" />
      <div className="admin-login-glow admin-login-glow--cool" />

      <main className="admin-login-page">
        <section className="admin-login-card" aria-labelledby="admin-login-title">
          <div className="admin-login-brand">
            <div className="admin-login-brand-mark" aria-hidden="true">
              <span className="material-symbols-outlined">volunteer_activism</span>
            </div>
            <span className="admin-login-brand-name">KindNest</span>
          </div>

          <div className="admin-login-portal-badge">
            <span className="material-symbols-outlined">verified_user</span>
            <span>Administrative Trustee Portal</span>
          </div>

          <div className="admin-login-heading">
            <h1 id="admin-login-title">Welcome back</h1>
            <p>
              Sign in to manage KindNest operations and review community needs.
            </p>
          </div>

          <form className="admin-login-form" onSubmit={handleSubmit}>
            <div className="admin-login-field">
              <label htmlFor="email">Work Email</label>

              <div className="admin-login-input-wrap">
                <span className="material-symbols-outlined admin-login-input-icon">mail</span>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@kindnest.org"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="admin-login-field">
              <div className="admin-login-label-row">
                <label htmlFor="password">Password</label>
                <a href="/account-recovery" className="admin-login-forgot-link">
                  Forgot Password?
                </a>
              </div>

              <div className="admin-login-input-wrap">
                <span className="material-symbols-outlined admin-login-input-icon">lock</span>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="admin-login-toggle-password"
                  aria-label="Toggle password visibility"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  <span className="material-symbols-outlined">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            <label className="admin-login-remember">
              <input type="checkbox" name="rememberMe" />
              <span>Remember me on this device</span>
            </label>

            <button
              type="submit"
              className="admin-login-submit"
              disabled={isSubmitting}
            >
              <span>{isSubmitting ? "Signing in..." : "Sign in securely"}</span>
              <span className="material-symbols-outlined admin-login-arrow">
                arrow_forward
              </span>
            </button>
            {errorMessage && (
              <p className="admin-login-error" role="alert">
                {errorMessage}
              </p>
            )}
          </form>
          <p className="admin-login-help">
            Need access? Contact your KindNest administrator.
          </p>
        </section>
      </main>

      <footer className="admin-login-security-footer">
        <span className="material-symbols-outlined">shield</span>
        <span>Secure trustee access <span aria-hidden="true">·</span> Multi-factor protected</span>
      </footer>
    </div>
  );
};

export default AdminLoginPage;