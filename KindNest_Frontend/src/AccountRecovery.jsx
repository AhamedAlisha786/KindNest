import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  resetAccountPassword,
  sendPasswordResetOtp,
  verifyPasswordResetOtp,
} from "./api";
import "./AccountRecovery.css";

const STEPS = [
  {
    number: 1,
    label: "Email",
    description: "Enter your registered email address",
  },
  {
    number: 2,
    label: "Verify code",
    description: "Confirm your email address",
  },
  {
    number: 3,
    label: "New password",
    description: "Create a new password",
  },
];

function Stepper({ currentStep }) {
  return (
    <aside className="recovery-steps-panel" aria-label="Password recovery steps">
      <div className="recovery-steps-heading">
        <p>RECOVERY FLOW</p>
        <h2>Your progress</h2>
        <span>Follow these steps to regain access.</span>
      </div>

      <ol className="stepper">
        {STEPS.map((step) => {
          const completed = currentStep > step.number;
          const active = currentStep === step.number;

          return (
            <li
              key={step.number}
              className={`stepper-item ${active ? "active" : ""} ${
                completed ? "completed" : ""
              }`}
              aria-current={active ? "step" : undefined}
            >
              <span className="stepper-number">
                {completed ? (
                  <span className="material-symbols-outlined" aria-hidden="true">
                    check
                  </span>
                ) : (
                  step.number
                )}
              </span>
              <span className="stepper-copy">
                <span className="stepper-label">{step.label}</span>
                <span className="stepper-description">{step.description}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}

export default function AccountRecovery() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [timeLeft, setTimeLeft] = useState(45);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const otpRefs = useRef([]);

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const otpValue = otp.join("");

  const hasMinLength = password.length >= 8;
  const hasUpperAndNumber = /[A-Z]/.test(password) && /\d/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const passwordsMatch =
    password.length > 0 && password === confirmPassword;

  const passwordStrength =
    hasMinLength && hasUpperAndNumber && hasSpecial
      ? "Strong"
      : password.length >= 8
      ? "Good"
      : password.length > 0
      ? "Weak"
      : "";

  useEffect(() => {
    if (step !== 2 || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((value) => Math.max(value - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [step, timeLeft]);

  const startOtpTimer = () => setTimeLeft(45);

  const handleSendCode = async (event) => {
    event.preventDefault();
    setError("");

    if (!isValidEmail) {
      setError("Please enter a valid registered email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      await sendPasswordResetOtp(email);
      setOtp(["", "", "", "", "", ""]);
      setStep(2);
      startOtpTimer();

      setTimeout(() => otpRefs.current[0]?.focus(), 50);
    } catch (requestError) {
      setError(requestError.message || "Could not send verification code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOtpChange = (index, value) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    setError("");

    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, event) => {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowLeft" && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowRight" && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (event) => {
    event.preventDefault();

    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pasted) return;

    const next = [...otp];
    pasted.split("").forEach((digit, index) => {
      next[index] = digit;
    });

    setOtp(next);
    const focusIndex = Math.min(pasted.length, 5);
    setTimeout(() => otpRefs.current[focusIndex]?.focus(), 0);
  };

  const handleVerifyOtp = async (event) => {
    event.preventDefault();
    setError("");

    if (otpValue.length !== 6) {
      setError("Please enter the complete 6-digit verification code.");
      return;
    }

    setIsSubmitting(true);
    try {
      await verifyPasswordResetOtp(email, otpValue);
      setStep(3);
    } catch (requestError) {
      setError(requestError.message || "Could not verify verification code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (timeLeft > 0) return;

    setError("");
    setIsSubmitting(true);
    try {
      await sendPasswordResetOtp(email);
      setOtp(["", "", "", "", "", ""]);
      startOtpTimer();
      setTimeout(() => otpRefs.current[0]?.focus(), 50);
    } catch (requestError) {
      setError(requestError.message || "Could not resend verification code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();
    setError("");

    if (!hasMinLength || !hasUpperAndNumber || !hasSpecial) {
      setError(
        "Password must contain at least 8 characters, one uppercase letter, one number, and one special symbol."
      );
      return;
    }

    if (!passwordsMatch) {
      setError("The passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      await resetAccountPassword({
        email,
        newPassword: password,
        confirmPassword,
      });
      setSuccess(true);
    } catch (requestError) {
      setError(requestError.message || "Could not reset password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const goToStep = (targetStep) => {
    setError("");

    // Only allow going backwards from the current flow.
    if (targetStep < step) {
      setStep(targetStep);
      if (targetStep === 2) startOtpTimer();
    }
  };

  return (
    <main className="recovery-page admin-recovery-page">
      <div className="recovery-container">
        <section className="heading-row">
          <h1>Reset your password</h1>
        </section>

        <div className="recovery-workspace">
          <section className="recovery-card">
            <div className="card-glow" />

            {success ? (
              <div className="success-state">
                <div className="success-icon">
                  <span className="material-symbols-outlined" aria-hidden="true">
                    check
                  </span>
                </div>
                <span className="status-pill success-pill">
                  IDENTITY VERIFIED · PASSWORD UPDATED
                </span>
                <h2>Password Updated Successfully</h2>
                <p>
                  Your KindNest account password has been updated. You can now
                  continue to sign in with your new password.
                </p>
                <Link to="/admin-login" className="primary-button">
                  Back to Sign In{" "}
                  <span className="material-symbols-outlined" aria-hidden="true">
                    arrow_forward
                  </span>
                </Link>
              </div>
            ) : (
              <>
              {step === 1 && (
                <div className="step-content">
                  <div className="step-topline">
                    <span className="status-pill teal-pill">
                      <span className="material-symbols-outlined" aria-hidden="true">
                        lock_reset
                      </span>
                      PASSWORD RECOVERY
                    </span>
                  </div>

                  <div className="large-icon teal-bg" aria-hidden="true">
                    <span className="material-symbols-outlined">mail</span>
                  </div>

                  <h2>Find your registered account</h2>
                  <p className="description">
                    Enter the registered email address associated with your account.
                  </p>

                  <form onSubmit={handleSendCode} className="form">
                    <div className="field-group">
                      <div className="field-label-row">
                        <label htmlFor="email">Registered email</label>
                        {isValidEmail && (
                          <span className="verified-label">
                            <span className="material-symbols-outlined" aria-hidden="true">
                              check_circle
                            </span>
                            Verified Account
                          </span>
                        )}
                      </div>

                      <div className="input-wrap">
                        <span className="input-icon material-symbols-outlined" aria-hidden="true">
                          mail
                        </span>
                        <input
                          id="email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@kindnest.org"
                          autoComplete="email"
                        />
                        {isValidEmail && (
                          <span className="input-end-icon material-symbols-outlined" aria-hidden="true">
                            check
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="notice">
                      <span className="material-symbols-outlined" aria-hidden="true">
                        info
                      </span>
                      <p>
                        A verification code will be sent to the email address
                        linked to your registered account.
                      </p>
                    </div>

                    {error && <div className="form-error">{error}</div>}

                    <button type="submit" className="primary-button" disabled={isSubmitting}>
                      {isSubmitting ? "Sending..." : "Continue"}{" "}
                      <span className="material-symbols-outlined" aria-hidden="true">
                        arrow_forward
                      </span>
                    </button>
                  </form>

                  <div className="bottom-center">
                    <Link to="/admin-login" className="link-button">
                      Back to sign in
                    </Link>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="step-content">
                  <div className="step-topline">
                    <span className="status-pill green-pill">
                      <span className="material-symbols-outlined" aria-hidden="true">
                        mail
                      </span>
                      EMAIL VERIFICATION
                    </span>
                  </div>

                  <div className="large-icon teal-bg" aria-hidden="true">
                    <span className="material-symbols-outlined">dialpad</span>
                  </div>

                  <h2>Enter Verification Code (OTP)</h2>
                  <p className="description">
                    We've sent a 6-digit verification code to{" "}
                    <strong>{email}</strong>. Enter the code below to
                    continue.
                  </p>

                  <form onSubmit={handleVerifyOtp} className="form">
                    <div className="field-group">
                      <div className="field-label-row">
                        <label>6-digit verification code</label>
                        <button
                          type="button"
                          className="text-button"
                          onClick={() => goToStep(1)}
                        >
                          Change email
                        </button>
                      </div>

                      <div className="otp-grid" onPaste={handleOtpPaste}>
                        {otp.map((digit, index) => (
                          <input
                            key={index}
                            ref={(element) => {
                              otpRefs.current[index] = element;
                            }}
                            value={digit}
                            inputMode="numeric"
                            maxLength={1}
                            aria-label={`OTP digit ${index + 1}`}
                            onChange={(e) =>
                              handleOtpChange(index, e.target.value)
                            }
                            onKeyDown={(e) => handleOtpKeyDown(index, e)}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="resend-box">
                      <span>
                        Resend code in{" "}
                        <strong>
                          00:{String(timeLeft).padStart(2, "0")}
                        </strong>
                      </span>
                      <button
                        type="button"
                        className="text-button"
                        disabled={timeLeft > 0 || isSubmitting}
                        onClick={handleResend}
                      >
                        Send Again
                      </button>
                    </div>

                    {error && <div className="form-error">{error}</div>}

                    <button type="submit" className="primary-button" disabled={isSubmitting}>
                      {isSubmitting ? "Verifying..." : "Verify Code & Proceed"}{" "}
                      <span className="material-symbols-outlined" aria-hidden="true">
                        arrow_forward
                      </span>
                    </button>
                  </form>

                  <div className="bottom-links">
                    <Link to="/admin-login" className="link-button">
                      <span className="material-symbols-outlined" aria-hidden="true">
                        arrow_back
                      </span>{" "}
                      Back to admin sign in
                    </Link>
                    <span>Didn't receive a code?</span>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="step-content">
                  <div className="step-topline">
                    <span className="status-pill teal-pill">
                      <span className="material-symbols-outlined" aria-hidden="true">
                        lock_reset
                      </span>
                      CREATE A NEW PASSWORD
                    </span>
                  </div>

                  <div className="large-icon green-bg" aria-hidden="true">
                    <span className="material-symbols-outlined">lock_reset</span>
                  </div>

                  <h2>Create New Password</h2>
                  <p className="description">
                    Choose a strong password to protect your account and
                    donation management credentials.
                  </p>

                  <form onSubmit={handleResetPassword} className="form">
                    <div className="field-group">
                      <label htmlFor="password">New Password</label>

                      <div className="input-wrap">
                        <span className="input-icon material-symbols-outlined" aria-hidden="true">
                          lock
                        </span>
                        <input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          className="visibility-button"
                          onClick={() => setShowPassword((value) => !value)}
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                        >
                          <span className="material-symbols-outlined" aria-hidden="true">
                            {showPassword ? "visibility_off" : "visibility"}
                          </span>
                        </button>
                      </div>

                      <div className="strength-area">
                        <div className="strength-label">
                          <span>Password Strength:</span>
                          <strong>{passwordStrength || "—"}</strong>
                        </div>
                        <div className="strength-bars">
                          <span className={hasMinLength ? "filled" : ""} />
                          <span className={hasUpperAndNumber ? "filled" : ""} />
                          <span className={hasSpecial ? "filled" : ""} />
                        </div>
                      </div>
                    </div>

                    <div className="field-group">
                      <div className="field-label-row">
                        <label htmlFor="confirmPassword">
                          Confirm New Password
                        </label>
                        {passwordsMatch && (
                          <span className="verified-label">
                            <span className="material-symbols-outlined" aria-hidden="true">
                              check_circle
                            </span>
                            Passwords match
                          </span>
                        )}
                      </div>

                      <div className="input-wrap">
                        <span className="input-icon material-symbols-outlined" aria-hidden="true">
                          lock
                        </span>
                        <input
                          id="confirmPassword"
                          type={showConfirm ? "text" : "password"}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          className="visibility-button"
                          onClick={() => setShowConfirm((value) => !value)}
                          aria-label={
                            showConfirm
                              ? "Hide confirm password"
                              : "Show confirm password"
                          }
                        >
                          <span className="material-symbols-outlined" aria-hidden="true">
                            {showConfirm ? "visibility_off" : "visibility"}
                          </span>
                        </button>
                      </div>
                    </div>

                    <div className="checklist">
                      <p>Password requirements</p>
                      <div className={hasMinLength ? "valid" : ""}>
                        <span className="material-symbols-outlined" aria-hidden="true">
                          {hasMinLength ? "check_circle" : "radio_button_unchecked"}
                        </span>
                        Minimum 8 characters
                        {password.length > 0 ? ` (${password.length} entered)` : ""}
                      </div>
                      <div className={hasUpperAndNumber ? "valid" : ""}>
                        <span className="material-symbols-outlined" aria-hidden="true">
                          {hasUpperAndNumber ? "check_circle" : "radio_button_unchecked"}
                        </span>
                        At least one uppercase letter &amp; number
                      </div>
                      <div className={hasSpecial ? "valid" : ""}>
                        <span className="material-symbols-outlined" aria-hidden="true">
                          {hasSpecial ? "check_circle" : "radio_button_unchecked"}
                        </span>
                        One special symbol (@, #, $, etc.)
                      </div>
                    </div>

                    {error && <div className="form-error">{error}</div>}

                    <button type="submit" className="primary-button" disabled={isSubmitting}>
                      {isSubmitting ? "Updating..." : "Reset & Update Password"}{" "}
                      <span className="material-symbols-outlined" aria-hidden="true">
                        arrow_forward
                      </span>
                    </button>
                  </form>

                  <div className="bottom-center">
                    Remember your password?{" "}
                    <Link to="/admin-login" className="link-button">
                      Back to admin sign in
                    </Link>
                  </div>
                </div>
              )}
              </>
            )}
          </section>
          <Stepper currentStep={step} />
        </div>

        <footer>
          © KindNest · Administrator account recovery
        </footer>
      </div>
    </main>
  );
}