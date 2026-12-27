import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "./ContextApi/AuthContext";

const PORTAL_PATHS = {
  DONOR: "/donor-dashboard",
  ORPHANAGE: "/orphanagePortal",
};

export default function OAuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const handled = useRef(false);
  const errorMessage =
    searchParams.get("message") ||
    searchParams.get("error_description") ||
    (!PORTAL_PATHS[searchParams.get("role")] ||
    !searchParams.get("accessToken") ||
    !searchParams.get("refreshToken")
      ? "Google sign-in did not return a complete session. Please try again."
      : "");

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const role = searchParams.get("role");
    const accessToken = searchParams.get("accessToken");
    const refreshToken = searchParams.get("refreshToken");
    const userId = searchParams.get("userId");
    const callbackError = searchParams.get("error");

    if (callbackError) {
      return;
    }

    if (!PORTAL_PATHS[role] || !accessToken || !refreshToken) {
      return;
    }

    login({ role, accessToken, refreshToken, userId, rememberMe: true });
    navigate(PORTAL_PATHS[role], { replace: true });
  }, [login, navigate, searchParams]);

  return (
    <main className="kindnest-login-page">
      <section className="login-card" aria-live="polite">
        <h1>{errorMessage ? "Google sign-in failed" : "Signing you in..."}</h1>
        <p>
          {errorMessage || "Finishing your KindNest sign-in. Please wait."}
        </p>
        {errorMessage && (
          <a className="primary-button" href="/login">
            Return to login
          </a>
        )}
      </section>
    </main>
  );
}
