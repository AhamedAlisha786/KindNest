import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./DonorRegistration.css";
import { createDonorRegistration } from "./api";
import Navbar from "./components/Navbar";

const causes = [
  {
    id: "WINTER_SUPPORT",
    title: "Winter Needs & Bedding",
    description: "Thermal blankets, heaters & warm apparel",
  },
  {
    id: "MEDICAL_CARE",
    title: "Pediatric Medicine",
    description: "Vitamins, checkups & vital treatments",
  },
  {
    id: "EDUCATION",
    title: "Shelter STEM Education",
    description: "Textbooks, tablets & tutoring supplies",
  },
  {
    id: "INFANT_CARE",
    title: "Infant Care Packages",
    description: "Formulas, diapers & neonatal sanitization",
  },
];

function Icon({ children, className = "" }) {
  return (
    <span className={`material-symbols-outlined ${className}`}>
      {children}
    </span>
  );
}

function SectionHeading({ number, children, variant = "primary" }) {
  return (
    <div className="section-heading">
      <span className={`section-number ${variant}`}>{number}</span>
      <h2>{children}</h2>
    </div>
  );
}

const REGISTRATION_STEPS = ["Account", "Giving", "Preferences"];

function RegistrationStepper({ currentStep, onSelectStep }) {
  return (
    <ol className="registration-stepper" aria-label="Donor registration progress">
      {REGISTRATION_STEPS.map((label, index) => {
        const step = index + 1;
        const isComplete = step < currentStep;

        return (
          <li
            key={label}
            className={`registration-stepper__item${
              isComplete ? " is-complete" : ""
            }${step === currentStep ? " is-current" : ""}`}
          >
            <button
              type="button"
              onClick={() => onSelectStep(step)}
              disabled={step >= currentStep}
              aria-current={step === currentStep ? "step" : undefined}
              aria-label={`Step ${step}: ${label}${
                isComplete ? " (completed)" : ""
              }`}
            >
              <span className="registration-stepper__number">
                {isComplete ? <Icon>check</Icon> : step}
              </span>
              <span className="registration-stepper__label">{label}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function getPasswordStrength(password) {
  let score = 0;

  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (!password) {
    return { score: 0, label: "Enter password", className: "empty" };
  }

  if (score === 1) {
    return { score, label: "Weak", className: "weak" };
  }

  if (score === 2) {
    return { score, label: "Fair", className: "fair" };
  }

  if (score === 3) {
    return { score, label: "Good", className: "good" };
  }

  return { score: 4, label: "Excellent", className: "excellent" };
}

export default function DonorRegistration() {
  const [password, setPassword] = useState("");
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedCauses, setSelectedCauses] = useState([
    "WINTER_SUPPORT",
    "MEDICAL_CARE",
  ]);
  const [givingType, setGivingType] = useState("ONETIME");
  const [taxReceipts, setTaxReceipts] = useState(true);
  const [photoUpdates, setPhotoUpdates] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const formRef = useRef(null);
  const stepRefs = useRef([]);

  const strength = getPasswordStrength(password);

  const toggleCause = (causeId) => {
    setSelectedCauses((current) =>
      current.includes(causeId)
        ? current.filter((id) => id !== causeId)
        : [...current, causeId]
    );
  };

  const validateCurrentStep = () => {
    const invalidInput = stepRefs.current[currentStep - 1]?.querySelector(
      "input:invalid"
    );

    if (invalidInput) {
      invalidInput.reportValidity();
      return false;
    }

    return true;
  };

  const handleNextStep = () => {
    setErrorMessage("");
    if (!validateCurrentStep()) return;

    if (currentStep === 1) {
      const confirmPassword = formRef.current?.elements.namedItem(
        "confirmPassword"
      )?.value;
      if (password !== confirmPassword) {
        setErrorMessage("Passwords do not match.");
        return;
      }
    }

    setCurrentStep((step) => Math.min(step + 1, REGISTRATION_STEPS.length));
  };

  const handlePreviousStep = () => {
    setErrorMessage("");
    setCurrentStep((step) => Math.max(step - 1, 1));
  };

  const handleStepSelect = (step) => {
    if (step < currentStep) {
      setErrorMessage("");
      setCurrentStep(step);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (currentStep < REGISTRATION_STEPS.length) {
      handleNextStep();
      return;
    }

    setErrorMessage("");
    setSuccessMessage("");

    if (!validateCurrentStep()) return;

    const formData = new FormData(event.currentTarget);
    const confirmPassword = formData.get("confirmPassword");

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    const registration = {
      firstName: formData.get("firstName").trim(),
      lastName: formData.get("lastName").trim(),
      email: formData.get("email").trim(),
      password,
      confirmPassword,
      supportedCauses: selectedCauses,
      givingType,
      taxReceiptsEnabled: taxReceipts,
      photoUpdatesEnabled: photoUpdates,
      termsAccepted: formData.get("termsAccepted") === "on",
    };

    setIsSubmitting(true);

    try {
      const result = await createDonorRegistration(registration);
      const donorId =
        result.donorId ||
        result.id ||
        result.donor?.id ||
        result.data?.donorId ||
        result.data?.id;

      if (donorId) {
        try {
          localStorage.setItem("donorId", String(donorId));
        } catch {
          setErrorMessage(
            "Your account was created, but this browser could not save your donor ID. Configure VITE_DONOR_ID to use messaging."
          );
        }
      }

      setSubmitted(true);
      setSuccessMessage(
        result.message || "Donor account created successfully."
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to create your donor account. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Navbar showMessages={false} />
      <main className="donor-page">
      <div className="donor-glow donor-glow-left" />
      <div className="donor-glow donor-glow-right" />

      <div className="donor-wrapper">
        <header className="donor-header">

          <h1>Become a KindNest Supporter</h1>

          <p>
            Join a community connecting donors with requests shared by children&apos;s homes.
          </p>
        </header>

        <form
          ref={formRef}
          className="donor-card"
          onSubmit={handleSubmit}
          noValidate
        >
          <RegistrationStepper
            currentStep={currentStep}
            onSelectStep={handleStepSelect}
          />

          <div
            className="donor-step-panel"
            hidden={currentStep !== 1}
            ref={(element) => {
              stepRefs.current[0] = element;
            }}
          >
          <section className="donor-section">
            <SectionHeading number="1">
              Personal Information
            </SectionHeading>

            <div className="two-column-grid">
              <div className="form-field">
                <label htmlFor="firstName">First Name</label>
                <input
                  id="firstName"
                  name="firstName"
                  placeholder="Elena"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="lastName">Last Name</label>
                <input
                  id="lastName"
                  name="lastName"
                  placeholder="Vance"
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="email">Email Address</label>

              <div className="input-with-icon">
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="elena@example.com"
                  required
                />
                <Icon>mark_email_read</Icon>
              </div>

              <small>
                Required for escrow audit trails, photo deliveries, and tax
                documentation.
              </small>
            </div>

            <div className="two-column-grid">
              <div className="form-field">
                <label htmlFor="password">Create Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••••••"
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  placeholder="••••••••••••"
                  minLength={8}
                  required
                />
              </div>
            </div>

            <div className="password-security">
              <div className="security-header">
                <span>Password Security</span>
                <strong className={strength.className}>
                  {strength.label}
                </strong>
              </div>

              <div className="strength-bars">
                {[1, 2, 3, 4].map((bar) => (
                  <span
                    key={bar}
                    className={
                      bar <= strength.score
                        ? `strength-bar ${strength.className}`
                        : "strength-bar"
                    }
                  />
                ))}
              </div>
            </div>
          </section>

          </div>

          <div
            className="donor-step-panel"
            hidden={currentStep !== 2}
            ref={(element) => {
              stepRefs.current[1] = element;
            }}
          >
          <section className="donor-section">
            <SectionHeading number="2" variant="teal">
              Impact Focus &amp; Frequency
            </SectionHeading>

            <div className="subsection">
              <label className="subsection-label">
                Causes You Wish to Support <span>(Optional)</span>
              </label>

              <div className="cause-grid">
                {causes.map((cause) => (
                  <label className="cause-option" key={cause.id}>
                    <input
                      type="checkbox"
                      checked={selectedCauses.includes(cause.id)}
                      onChange={() => toggleCause(cause.id)}
                    />

                    <span className="cause-copy">
                      <strong>{cause.title}</strong>
                      <small>{cause.description}</small>
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="subsection giving-subsection">
              <label className="subsection-label">Giving Preference</label>

              <div className="giving-grid">
                <label
                  className={`giving-option ${
                    givingType === "ONETIME" ? "selected" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="givingType"
                    value="ONETIME"
                    checked={givingType === "ONETIME"}
                    onChange={() => setGivingType("ONETIME")}
                  />
                  <span>One-time Giver</span>
                </label>

                <label
                  className={`giving-option monthly ${
                    givingType === "MONTHLY" ? "selected" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="givingType"
                    value="MONTHLY"
                    checked={givingType === "MONTHLY"}
                    onChange={() => setGivingType("MONTHLY")}
                  />

                  <span>Monthly Sustainer</span>
                  <b>Save 15%</b>
                </label>
              </div>
            </div>
          </section>

          </div>

          <div
            className="donor-step-panel"
            hidden={currentStep !== 3}
            ref={(element) => {
              stepRefs.current[2] = element;
            }}
          >
          <section className="donor-section">
            <SectionHeading number="3" variant="neutral">
              Receipts &amp; Updates
            </SectionHeading>

            <div className="updates-box">
              <label className="update-option">
                <input
                  type="checkbox"
                  checked={taxReceipts}
                  onChange={(event) => setTaxReceipts(event.target.checked)}
                />

                <span>
                  <strong>Email me contribution receipts</strong>
                  <small>
                    Receive available receipts and contribution confirmations by email.
                  </small>
                </span>
              </label>

              <label className="update-option">
                <input
                  type="checkbox"
                  checked={photoUpdates}
                  onChange={(event) => setPhotoUpdates(event.target.checked)}
                />

                <span>
                  <strong>Updates about supported needs</strong>
                  <small>
                    Receive updates when participating homes share them.
                  </small>
                </span>
              </label>
            </div>
          </section>

          <section className="guarantee-box">
            <Icon>shield_lock</Icon>

            <div>
              <strong>Stay informed about your support</strong>
              <p>
                Review each request before contributing and check your account for available records and updates.
              </p>
            </div>
          </section>

          <section className="submit-section">
            <label className="terms-option">
              <input type="checkbox" name="termsAccepted" required />
              <span>
                I agree to the KindNest{" "}
                <a href="#terms">Terms of Service</a>,{" "}
                <a href="#escrow">Escrow Rules</a>, and{" "}
                <a href="#privacy">Privacy Policy</a>.
              </span>
            </label>

            <button
              className={`submit-button ${submitted ? "submitted" : ""}`}
              type="submit"
              disabled={isSubmitting || submitted}
            >
              <span>
                {isSubmitting
                  ? "Creating Account..."
                  : submitted
                    ? "Welcome to KindNest!"
                    : "Create Donor Account"}
              </span>
              <Icon>
                {submitted
                  ? "check_circle"
                  : isSubmitting
                    ? "progress_activity"
                    : "arrow_forward"}
              </Icon>
            </button>
          </section>
          </div>

          <div className="step-navigation">
            {currentStep > 1 ? (
              <button
                type="button"
                className="step-navigation__back"
                onClick={handlePreviousStep}
              >
                <Icon>arrow_back</Icon>
                Back
              </button>
            ) : (
              <span />
            )}
            {currentStep < REGISTRATION_STEPS.length && (
              <button
                type="button"
                className="step-navigation__next"
                onClick={handleNextStep}
              >
                Continue
                <Icon>arrow_forward</Icon>
              </button>
            )}
          </div>

          {errorMessage && (
            <p className="registration-error" role="alert">
              {errorMessage}
            </p>
          )}
          {successMessage && (
            <p className="registration-success" role="status">
              {successMessage}
            </p>
          )}
        </form>

        <section className="trust-strip">
          <div>
            <Icon>lock_reset</Icon>
            <span>Browse community requests</span>
          </div>

          <i>•</i>

          <div>
            <Icon>photo_camera</Icon>
            <span>Doorstep Photo Proof</span>
          </div>

          <i>•</i>

          <div>
            <Icon>assured_workload</Icon>
            <span>Contribution records</span>
          </div>
        </section>

        <footer className="donor-footer">
          <span>
            Already have an account?{" "}
            <Link className="primary-link" to="/login">
              Sign In
            </Link>
          </span>

          <b>|</b>

          <span>
            Represent an orphanage or shelter?{" "}
            <Link className="teal-link" to="/orphanage-registration">
              Register your Institution
            </Link>
          </span>
        </footer>
      </div>
      </main>
    </>
  );
}
