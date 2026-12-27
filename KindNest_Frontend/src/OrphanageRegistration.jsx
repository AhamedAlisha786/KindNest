
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./OrphanageRegistration.css";
import { createOrphanageRegistration } from "./api";
import brandLogo from "./assets/kindnest-logo.jpg";

const REGISTRATION_STEPS = [
  "Organization",
  "Representative",
  "Documents & review",
];
const STEP_FIELDS = {
  1: [
    "organizationName",
    "registrationNumber",
    "licensedCapacity",
    "facilityAddress",
  ],
  2: ["directorName", "email", "phoneNumber", "password"],
  3: ["safeguardingPolicyAccepted"],
};

function Icon({ children, className = "" }) {
  return (
    <span className={`material-symbols-outlined ${className}`}>
      {children}
    </span>
  );
}

function FormInput({
  label,
  icon,
  placeholder,
  type = "text",
  required = true,
  className = "",
  helpText,
  name,
  autoComplete,
  minLength,
}) {
  const id = `registration-${name}`;

  return (
    <div className={className}>
      <label className="field-label" htmlFor={id}>
        {label} {required && <span className="required">*</span>}
      </label>

      <div className="input-container">
        <Icon className="field-icon">{icon}</Icon>

        {type === "textarea" ? (
          <textarea
            className="form-input textarea-input"
            id={id}
            name={name}
            placeholder={placeholder}
            required={required}
            rows={3}
          />
        ) : (
          <input
            className="form-input"
            id={id}
            name={name}
            type={type}
            placeholder={placeholder}
            required={required}
            autoComplete={autoComplete}
            minLength={minLength}
          />
        )}
      </div>

      {helpText && <p className="field-help">{helpText}</p>}
    </div>
  );
}

function SectionTitle({ number, children }) {
  return (
    <div className="section-title">
      <span className="section-number">{number}</span>
      <h2>{children}</h2>
    </div>
  );
}

function UploadCard({
  icon,
  title,
  description,
  accent = "primary",
  file,
  onFileChange,
}) {
  const fileInputRef = useRef(null);

  return (
    <div
      className="upload-card"
      onClick={() => fileInputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          fileInputRef.current?.click();
        }
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        className="hidden-file-input"
        accept=".pdf,.jpg,.jpeg,.png"
        onClick={(event) => event.stopPropagation()}
        onChange={(event) => {
          const file = event.target.files?.[0] || null;
          onFileChange(file);

          if (file && file.size > 10 * 1024 * 1024) {
            event.target.value = "";
          }
        }}
      />

      <div className={`upload-icon ${accent}`}>
        <Icon>{icon}</Icon>
      </div>

      <h3>{title}</h3>

      <p>
        {file ? (
          <span className={`browse-link ${accent}`}>
            {file.name}
          </span>
        ) : (
          <>
            Drag &amp; drop or{" "}
            <span className={`browse-link ${accent}`}>
              browse files
            </span>
          </>
        )}
      </p>

      <small>{description}</small>
    </div>
  );
}

export default function OrphanageRegistration() {
  const navigate = useNavigate();
  const formRef = useRef(null);
  const successDialogButtonRef = useRef(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [reviewDetails, setReviewDetails] = useState(null);
  const [files, setFiles] = useState({
    operatingLicense: null,
    taxExemptionLetter: null,
    facilitySafetyReport: null,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSuccessDialogOpen, setIsSuccessDialogOpen] = useState(false);

  useEffect(() => {
    if (!isSuccessDialogOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    const previouslyFocusedElement = document.activeElement;
    document.body.style.overflow = "hidden";
    successDialogButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsSuccessDialogOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocusedElement?.focus?.();
    };
  }, [isSuccessDialogOpen]);

  const setFile = (name, file) => {
    if (file && file.size > 10 * 1024 * 1024) {
      setErrorMessage("Each document must be 10 MB or smaller.");
      setFiles((current) => ({
        ...current,
        [name]: null,
      }));
      return;
    }

    setErrorMessage("");

    setFiles((current) => ({
      ...current,
      [name]: file,
    }));
  };

  const validateStep = (step) => {
    if (step === 3 && (!files.operatingLicense || !files.taxExemptionLetter)) {
      setErrorMessage(
        "Please attach both the operating license and tax exemption letter."
      );
      return false;
    }

    for (const fieldName of STEP_FIELDS[step]) {
      const field = formRef.current?.elements.namedItem(fieldName);
      if (field && !field.checkValidity()) {
        field.reportValidity();
        return false;
      }
    }

    return true;
  };

  const continueToNextStep = () => {
    setErrorMessage("");
    if (!validateStep(currentStep)) return;

    if (currentStep === 2) {
      const formData = new FormData(formRef.current);
      setReviewDetails({
        organizationName: formData.get("organizationName"),
        registrationNumber: formData.get("registrationNumber"),
        licensedCapacity: formData.get("licensedCapacity"),
        facilityAddress: formData.get("facilityAddress"),
        directorName: formData.get("directorName"),
        email: formData.get("email"),
        phoneNumber: formData.get("phoneNumber"),
      });
    }

    setCurrentStep((step) => Math.min(step + 1, REGISTRATION_STEPS.length));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const returnToPreviousStep = () => {
    setErrorMessage("");
    setCurrentStep((step) => Math.max(step - 1, 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setErrorMessage("");
    setIsSuccessDialogOpen(false);

    if (currentStep < REGISTRATION_STEPS.length) {
      continueToNextStep();
      return;
    }

    if (!validateStep(currentStep)) {
      return;
    }

    const formData = new FormData(event.currentTarget);

    // Build registration object using backend DTO field names.
    const registration = {
    officialLegalName: formData.get("organizationName"),

    registrationNumber: formData.get("registrationNumber"),

    licensedChildCapacity: Number(
        formData.get("licensedCapacity")
    ),

    physicalFacilityAddress: formData.get("facilityAddress"),

    directorFullName: formData.get("directorName"),

    officialWorkEmail: formData.get("email"),

    directPhoneNumber: formData.get("phoneNumber"),

    password: formData.get("password"),

    safeguardingPolicyAccepted:
        formData.get("safeguardingPolicyAccepted") === "true",
};

    // Prevent submitting missing required fields.
    const missingFields = Object.entries(registration)
      .filter(([key, value]) => {
        return (
          value === null ||
          value === undefined ||
          value === "" ||
          (key === "licensedChildCapacity" &&
            (!Number.isFinite(value) || value <= 0))
        );
      })
      .map(([key]) => key);

    if (missingFields.length > 0) {
      setErrorMessage(
        `Please provide all required information: ${missingFields.join(", ")}`
      );
      return;
    }

    setIsSubmitting(true);

    try {
      await createOrphanageRegistration({
        registration,
        ...files,
      });

      setIsSuccessDialogOpen(true);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to submit your registration. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="registration-page">
      <div className="ambient-orb orb-primary" />
      <div className="ambient-orb orb-secondary" />

      <header className="registration-header">
        <div className="registration-pill">
          <Icon>holiday_village</Icon>
          <span>Orphanage &amp; Sanctuary Registration</span>
        </div>

        <Link to="/" className="brand registration-brand-link" aria-label="KindNest home">
          <img src={brandLogo} alt="KindNest" className="registration-brand-logo" />
        </Link>

        <h1>Register Your Child Care Center</h1>

        <p>
          Join the KindNest verified shelter network to receive direct,
          audited material aid and funding with zero administrative deductions.
        </p>
      </header>

      <form
        ref={formRef}
        className="registration-card"
        noValidate
        onSubmit={handleSubmit}
      >
        <div className="verification-banner">
          <div className="verification-content">
            <div className="verification-icon">
              <Icon className="brand-filled">verified_user</Icon>
            </div>

            <div>
              <div className="verification-heading">
                <h3>Institutional Vetting Protocol</h3>
                <span>Level 1 Vetted</span>
              </div>

              <p>
                Every center undergoes 48-hour identity cross-referencing
                and child safeguarding verification.
              </p>
            </div>
          </div>

          <div className="step-content">
            <span>Step {currentStep} of {REGISTRATION_STEPS.length}</span>
            <strong>{REGISTRATION_STEPS[currentStep - 1]}</strong>
            <div
              className="registration-progress"
              role="progressbar"
              aria-label="Registration progress"
              aria-valuenow={currentStep}
              aria-valuemin="1"
              aria-valuemax={REGISTRATION_STEPS.length}
            >
              <span
                style={{
                  width: `${(currentStep / REGISTRATION_STEPS.length) * 100}%`,
                }}
              />
            </div>
          </div>
        </div>

        <ol className="registration-stepper" aria-label="Registration steps">
          {REGISTRATION_STEPS.map((step, index) => {
            const stepNumber = index + 1;
            const isComplete = stepNumber < currentStep;
            const isCurrent = stepNumber === currentStep;

            return (
              <li
                className={[
                  isComplete ? "is-complete" : "",
                  isCurrent ? "is-current" : "",
                ].filter(Boolean).join(" ")}
                key={step}
                aria-current={isCurrent ? "step" : undefined}
              >
                <span className="registration-stepper-marker">
                  {isComplete ? <Icon>check</Icon> : stepNumber}
                </span>
                <span className="registration-stepper-label">{step}</span>
              </li>
            );
          })}
        </ol>

        <section className="form-section" hidden={currentStep !== 1}>
          <SectionTitle number="1">
            Organization Basic Information
          </SectionTitle>

          <div className="form-grid organization-grid">
            <FormInput
              className="full-width"
              label="Official Legal Name of Organization or Home"
              icon="apartment"
              name="organizationName"
              placeholder="e.g. St. Jude Children’s Sanctuary Society"
              helpText="As registered with state or national charity registries."
            />

            <FormInput
              label="Govt Reg / 501(c)(3) EIN Number"
              icon="badge"
              name="registrationNumber"
              placeholder="e.g. XX-XXXXXXX or NGO/2019/0812"
            />

            <FormInput
              label="Licensed Child Capacity"
              icon="family_restroom"
              name="licensedCapacity"
              placeholder="e.g. 48"
              type="number"
            />

            <FormInput
              className="full-width"
              label="Physical Facility Address"
              icon="pin_drop"
              name="facilityAddress"
              placeholder="Street address, building, district, postal code, and country"
              type="textarea"
            />
          </div>
        </section>

        <section className="form-section" hidden={currentStep !== 2}>
          <SectionTitle number="2">
            Director &amp; Verified Representative Details
          </SectionTitle>

          <div className="form-grid contact-grid">
            <FormInput
              label="Director Full Name"
              icon="person"
              name="directorName"
              placeholder="Director full name"
            />

            <FormInput
              label="Official Work Email"
              icon="mail"
              name="email"
              placeholder="director@example.org"
              type="email"
            />

            <FormInput
              label="Direct Phone Number"
              icon="phone"
              name="phoneNumber"
              placeholder="+91 9876543210"
              type="tel"
            />

            <FormInput
              label="Create Password"
              icon="lock"
              name="password"
              placeholder="At least 8 characters"
              type="password"
              autoComplete="new-password"
              minLength={8}
              helpText="Use at least 8 characters to secure your account."
            />
          </div>
        </section>

        <section className="form-section documents-section" hidden={currentStep !== 3}>
          <div className="documents-step-grid">
            {reviewDetails && (
              <section className="application-review" aria-labelledby="review-heading">
                <div>
                  <span className="review-eyebrow">Before you submit</span>
                  <h3 id="review-heading">Review your application</h3>
                </div>
                <dl>
                  <div>
                    <dt>Organization</dt>
                    <dd>{reviewDetails.organizationName}</dd>
                  </div>
                  <div>
                    <dt>Registration number</dt>
                    <dd>{reviewDetails.registrationNumber}</dd>
                  </div>
                  <div>
                    <dt>Licensed capacity</dt>
                    <dd>{reviewDetails.licensedCapacity}</dd>
                  </div>
                  <div>
                    <dt>Facility address</dt>
                    <dd>{reviewDetails.facilityAddress}</dd>
                  </div>
                  <div>
                    <dt>Representative</dt>
                    <dd>{reviewDetails.directorName}</dd>
                  </div>
                  <div>
                    <dt>Contact</dt>
                    <dd>{reviewDetails.email} · {reviewDetails.phoneNumber}</dd>
                  </div>
                </dl>
                <p>Password is never shown in this review.</p>
              </section>
            )}

            <div className="documents-content">
              <div className="documents-heading">
                <SectionTitle number="3">
                  Document Upload &amp; Verification Center
                </SectionTitle>

                <span className="encrypted-label">
                  <Icon>lock</Icon>
                  Encrypted storage
                </span>
              </div>

              <div className="upload-grid">
                <UploadCard
                  icon="upload_file"
                  title="Operating License / NGO Certificate *"
                  description="PDF, JPG, PNG up to 10MB"
                  accent="primary"
                  file={files.operatingLicense}
                  onFileChange={(file) =>
                    setFile("operatingLicense", file)
                  }
                />

                <UploadCard
                  icon="receipt_long"
                  title="Tax Exemption / 501(c)(3) Letter *"
                  description="Government-issued tax status letter"
                  accent="secondary"
                  file={files.taxExemptionLetter}
                  onFileChange={(file) =>
                    setFile("taxExemptionLetter", file)
                  }
                />

                <div className="facility-upload">
                  <div className="facility-upload-content">
                    <div className="upload-icon green">
                      <Icon>health_and_safety</Icon>
                    </div>

                    <div>
                      <div className="facility-title">
                        <h3>Facility Safety Inspection Report</h3>
                        <span>Optional</span>
                      </div>

                      <p>Fire safety, health clearance, or perimeter inspection</p>
                    </div>
                  </div>

                  <label className="attach-button">
                    {files.facilitySafetyReport
                      ? files.facilitySafetyReport.name
                      : "Attach Report"}

                    <input
                      type="file"
                      className="hidden-file-input"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(event) =>
                        setFile(
                          "facilitySafetyReport",
                          event.target.files?.[0] || null
                        )
                      }
                    />
                  </label>
                </div>
              </div>

              {(files.operatingLicense ||
                files.taxExemptionLetter ||
                files.facilitySafetyReport) && (
                <div className="attached-documents">
                  <h3>Attached Verification Documents</h3>

                  {Object.entries(files)
                    .filter(([, file]) => file)
                    .map(([name, file]) => (
                      <div className="document-row" key={name}>
                        <div className="document-info">
                          <div className="document-icon">
                            <Icon>description</Icon>
                          </div>

                          <div>
                            <strong>{file.name}</strong>
                            <span>
                              <Icon>check_circle</Icon>
                              {(file.size / (1024 * 1024)).toFixed(2)} MB
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="remove-document"
                          aria-label={`Remove ${file.name}`}
                          onClick={() => setFile(name, null)}
                        >
                          <Icon>close</Icon>
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </section>

        <div className="registration-step-actions">
          {currentStep > 1 && (
            <button
              className="step-back-button"
              type="button"
              onClick={returnToPreviousStep}
            >
              <Icon>arrow_back</Icon>
              Back
            </button>
          )}
          {currentStep < REGISTRATION_STEPS.length && (
            <button
              className="step-next-button"
              type="button"
              onClick={continueToNextStep}
            >
              {currentStep === 2 ? "Continue to documents" : "Continue"}
              <Icon>arrow_forward</Icon>
            </button>
          )}
        </div>

        <section className="audit-notice" hidden={currentStep !== 3}>
          <div className="audit-icon">
            <Icon>policy</Icon>
          </div>

          <div>
            <h3>The KindNest 48-Hour Field Audit Commitment</h3>
            <p>
              Before your home can receive public funding, an independent
              certified social worker or partner field liaison conducts a
              physical visit or live video credential inspection. This
              rigorous step protects both children and donors, maintaining
              the highest level of community trust.
            </p>
          </div>
        </section>

       <label className="safeguarding-checkbox" hidden={currentStep !== 3}>
    <input
        type="checkbox"
        name="safeguardingPolicyAccepted"
        value="true"
        required
    />

    <span>
        I hereby certify that all information submitted is accurate
        and represents an active, licensed childcare facility.
        I agree to abide by the
        <a href="#safeguarding-policy">
            KindNest Child Safeguarding Policy
        </a>
        and allow field visits by authorized auditing caseworkers.
    </span>
</label>

        {currentStep === 3 && (
          <button
            className="submit-button"
            type="submit"
            disabled={isSubmitting}
          >
            <span>
              {isSubmitting
                ? "Submitting..."
                : "Submit Institution for Verification"}
            </span>

            {!isSubmitting && <Icon>arrow_forward</Icon>}
          </button>
        )}

        {errorMessage && (
          <p className="error-message" role="alert">
            {errorMessage}
          </p>
        )}

      </form>

      <section className="metrics-grid">
        <div className="metric-card">
          <strong className="primary-text">100%</strong>
          <span>Direct Giving Pass-Through</span>
        </div>

        <div className="metric-card">
          <strong className="secondary-text">48 Hrs</strong>
          <span>Rigorous In-Person Vetting</span>
        </div>

        <div className="metric-card">
          <strong className="green-text">4,200+</strong>
          <span>Children Safe &amp; Supported</span>
        </div>
      </section>

      <footer className="registration-footer">
        <span>
          Already have an account?{" "}
          <Link className="primary-text" to="/login">
            Sign In
          </Link>
        </span>
      </footer>

      {isSuccessDialogOpen && (
        <div className="success-modal-backdrop">
          <section
            className="success-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="registration-success-title"
            aria-describedby="registration-success-description"
          >
            <div className="success-modal-icon">
              <Icon className="brand-filled">check_circle</Icon>
            </div>

            <span className="success-modal-stage">
              <Icon>verified</Icon>
              Stage 1 Complete
            </span>

            <h2 id="registration-success-title">
              Application Submitted Successfully!
            </h2>

            <p
              className="success-modal-description"
              id="registration-success-description"
            >
              Your application will be verified within 48 hours by our field
              team. An independent certified liaison will review your
              credentials and reach out to schedule an on-site visit or live
              credential walkthrough.
            </p>

            <div className="success-modal-inbox">
              <span className="success-modal-inbox-icon">
                <Icon>mail</Icon>
              </span>
              <div>
                <strong>Check Your Inbox</strong>
                <p>
                  We&apos;ve sent a receipt and real-time tracking link to the
                  registered director email address.
                </p>
              </div>
            </div>

            <button
              className="success-modal-confirm"
              type="button"
              // ref={successDialogButtonRef}
              // onClick={() => setIsSuccessDialogOpen(false)}
              onClick={() => navigate("/")}
            >
              Okay, Got It <Icon>check</Icon>
            </button>

            {/* <button
              className="success-modal-home"
              type="button"
              onClick={() => navigate("/")}
            >
              Return to Homepage
            </button> */}
          </section>
        </div>
      )}
    </main>
  );
}
