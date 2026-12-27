import { useCallback, useEffect, useMemo, useState } from "react";
import "./AdminVerfication.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import {
  approveOrphanageRegistration,
  declineOrphanageRegistration,
  getOrphanageDocumentUrl,
  getUnderReviewRegistrations,
} from "./api";

/* ==========================================================================
   Review checklist template
   ========================================================================== */
const INITIAL_CHECKLIST = [
  {
    id: "entity",
    title: "Confirm legal name and registration number",
    desc: "Compare the submitted organization details with its supporting records.",
    checked: false,
  },
  {
    id: "director",
    title: "Review director and contact information",
    desc: "Confirm the provided contact details are complete and consistent.",
    checked: false,
  },
  {
    id: "documents",
    title: "Review uploaded supporting documents",
    desc: "Open each attached file and verify its contents.",
    checked: false,
  },
  {
    id: "safeguarding",
    title: "Confirm safeguarding policy acceptance",
    desc: "Review the applicant's safeguarding acceptance and timestamp.",
    checked: false,
  },
];

function Icon({ name, size, className = "" }) {
  return (
    <span
      className={`material-symbols-outlined ${className}`.trim()}
      style={size ? { fontSize: size } : undefined}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}

function Pill({ tone = "neutral", icon, iconSize = 14, large = false, children, className = "" }) {
  return (
    <span className={`pill pill--${tone} ${large ? "pill--lg" : ""} ${className}`.trim()}>
      {icon && <Icon name={icon} size={iconSize} />}
      {children}
    </span>
  );
}

function formatFileSize(fileSize) {
  if (!Number.isFinite(fileSize) || fileSize < 0) return "Size unavailable";
  if (fileSize < 1024) return `${fileSize} B`;
  if (fileSize < 1024 * 1024) return `${(fileSize / 1024).toFixed(1)} KB`;
  return `${(fileSize / (1024 * 1024)).toFixed(1)} MB`;
}

/* ==========================================================================
   Header
   ========================================================================== */

// function Header() {
//   return (
//     <header className="header">
//       <div className="header__inner">
//         <div className="header__left">
//           <a className="brand" href="#">
//             <img className="brand__logo" src={LOGO_SRC} alt="KindNest Brand Logo" />
//             <span className="brand__name t-headline-sm c-on-surface">KindNest</span>
//           </a>
//           <nav className="nav">
//             {NAV_LINKS.map((link) => (
//               <a
//                 key={link.path}
//                 href="#"
//                 className={`nav__link t-label-md ${link.active ? "nav__link--active" : ""}`}
//                 aria-current={link.active ? "page" : undefined}
//               >
//                 {link.label}
//               </a>
//             ))}
//           </nav>
//         </div>

//         <div className="header__right">
//           <button className="icon-btn" type="button" aria-label="Search needs">
//             <Icon name="search" size={22} />
//           </button>
//           <button className="icon-btn" type="button" aria-label="Notifications">
//             <Icon name="notifications" size={22} />
//             <span className="icon-btn__dot" />
//           </button>
//           <a className="donate-btn t-label-md" href="#">
//             Donate Now
//           </a>
//           <img className="avatar" src={AVATAR_SRC} alt="Profile" />
//         </div>
//       </div>
//     </header>
//   );
// }

/* ==========================================================================
   Title bar + KPIs
   ========================================================================== */

function TitleBar({ onRefresh, refreshing }) {
  return (
    <div className="titlebar">
      <div className="titlebar__main">
        <div className="breadcrumbs t-label-sm">
          <span className="breadcrumbs__item">Admin Workspace</span>
          <Icon name="chevron_right" size={12} />
          <span className="breadcrumbs__item">Institutional Vetting</span>
          <Icon name="chevron_right" size={12} />
          <span className="breadcrumbs__current">Verification Queue</span>
        </div>

        <div className="titlebar__heading">
          <h1 className="titlebar__title t-headline-lg">Institutional Compliance &amp; Verification Desk</h1>
          <div className="live-badge t-label-sm">
            <span className="live-badge__dot" />
            Under-review registrations
          </div>
          <div className="clearance-badge t-label-sm">
            <Icon name="admin_panel_settings" size={16} className="c-tertiary" />
            Admin Review Workspace
          </div>
        </div>
      </div>

      <div className="titlebar__sync">
        <div className="sync-status">
          <Icon name="verified" size={16} className="c-tertiary" />
          <span className="t-label-sm c-on-surface">
            Queue Sync: <span className="is-bold c-tertiary">Under-review registrations</span>
          </span>
        </div>
        <button
          className="refresh-btn"
          type="button"
          title="Refresh Application Feed"
          onClick={onRefresh}
          disabled={refreshing}
        >
          <Icon name="sync" size={20} className={refreshing ? "is-spinning" : ""} />
        </button>
      </div>
    </div>
  );
}

function KpiGrid({ registrations }) {
  const documentCount = registrations.reduce(
    (count, registration) => count + (registration.documents?.length ?? 0),
    0
  );
  const licensedCapacity = registrations.reduce(
    (total, registration) =>
      total + (Number(registration.licensedChildCapacity) || 0),
    0
  );
  const safeguardingAccepted = registrations.filter(
    (registration) => registration.safeguardingPolicyAccepted
  ).length;
  const kpis = [
    {
      label: "Pending Review",
      value: registrations.length,
      unit: "Applications",
      valueClass: "c-primary",
      note: "Current queue",
      noteIcon: "schedule",
      noteClass: "c-tertiary",
      icon: "pending_actions",
      iconClass: "kpi__icon--primary",
    },
    {
      label: "Documents Submitted",
      value: documentCount,
      unit: "Documents",
      valueClass: "c-secondary",
      note: "Across pending applications",
      noteIcon: "description",
      noteClass: "c-secondary",
      icon: "folder_open",
      iconClass: "kpi__icon--secondary",
    },
    {
      label: "Licensed Capacity",
      value: licensedCapacity,
      unit: "Places",
      valueClass: "c-on-surface",
      note: "Combined applicants' capacity",
      noteIcon: "groups",
      noteClass: "c-tertiary",
      icon: "diversity_3",
      iconClass: "kpi__icon--high",
    },
    {
      label: "Safeguarding Accepted",
      value: safeguardingAccepted,
      unit: `of ${registrations.length}`,
      valueClass: "c-on-surface",
      note: "Pending applications",
      noteIcon: "verified_user",
      noteClass: "c-variant",
      icon: "policy",
      iconClass: "kpi__icon--base",
    },
  ];

  return (
    <div className="kpi-grid">
      {kpis.map((k) => (
        <div className="kpi" key={k.label}>
          <div className="kpi__body">
            <span className="t-label-sm c-variant">{k.label}</span>
            <div className="kpi__value-row">
              <span className={`kpi__value t-display ${k.valueClass}`}>{k.value}</span>
              <span className="kpi__unit t-label-sm">{k.unit}</span>
            </div>
            <span className={`kpi__note t-body-sm ${k.noteClass}`}>
              <Icon name={k.noteIcon} size={14} /> {k.note}
            </span>
          </div>
          <div className={`kpi__icon ${k.iconClass}`}>
            <Icon name={k.icon} size={24} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ==========================================================================
   Queue column
   ========================================================================== */

function QueueCard({ registration, active, onSelect }) {
  const documents = registration.documents ?? [];
  const selectOnKey = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect();
    }
  };
  return (
    <div
      className={`queue-card ${active ? "queue-card--active" : ""}`}
      data-id={registration.id}
      role="button"
      tabIndex={0}
      aria-pressed={active}
      onClick={onSelect}
      onKeyDown={selectOnKey}
    >
      {active && <div className="queue-card__accent" />}

      <div className="queue-card__head">
        <div className="queue-card__title-wrap">
          <span className="t-title-md c-on-surface is-bold">
            {registration.officialLegalName || "Unnamed orphanage"}
          </span>
          <Pill tone="teal" icon="pending_actions">
            {registration.status || "UNDER_REVIEW"}
          </Pill>
        </div>
        <div className="queue-card__score">
          <Pill tone="neutral" icon="badge">
            {registration.registrationNumber || "No registration number"}
          </Pill>
        </div>
      </div>

      <div className="queue-card__meta t-body-sm">
        <Icon name="location_on" size={16} className={active ? "c-primary" : ""} />
        <span>{registration.physicalFacilityAddress || "Address not provided"}</span>
        <span>•</span>
        <span>
          Director: <strong>{registration.directorFullName || "Not provided"}</strong>
        </span>
      </div>

      <div className="queue-card__facts t-body-sm">
        <div className="queue-card__fact">
          <Icon name="groups" size={14} className="c-variant" />
          <span>Licensed capacity: {registration.licensedChildCapacity ?? "Not provided"}</span>
        </div>
        <div className="queue-card__fact">
          <Icon name="description" size={14} className="c-variant" />
          <span>{documents.length} document{documents.length === 1 ? "" : "s"}</span>
        </div>
      </div>

      <div className="queue-card__foot t-label-sm">
        <span className="queue-card__foot-item">
          <Icon name="mail" size={14} />
          {registration.officialWorkEmail || "Email not provided"}
        </span>
        <span className="queue-card__foot-end queue-card__foot-end--primary">
          Review details <Icon name="arrow_forward" size={14} />
        </span>
      </div>
    </div>
  );
}

function QueueColumn({
  registrations,
  selectedId,
  onSelect,
  loading,
  error,
}) {
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return registrations;
    return registrations.filter((registration) =>
      [
        registration.officialLegalName,
        registration.registrationNumber,
        registration.physicalFacilityAddress,
        registration.directorFullName,
        registration.officialWorkEmail,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(q))
    );
  }, [query, registrations]);

  return (
    <div className="col col--queue">
      <div className="search-panel">
        <div className="search-box">
          <Icon name="search" className="search-box__icon-left" />
          <input
            className="search-box__input"
            type="text"
            placeholder="Search name, registration number, director, email, or address..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Icon name="tune" className="search-box__icon-right" />
        </div>

        <div className="filter-pills">
          <span className="filter-pill filter-pill--active t-label-sm">
            Under Review ({registrations.length})
          </span>
          <span className="filter-pill t-label-sm">
            Showing {visible.length} matching
          </span>
        </div>
      </div>

      <div className="queue-list">
        {loading && <div className="queue-empty t-body-sm">Loading registrations…</div>}
        {!loading && error && (
          <div className="queue-empty t-body-sm" role="alert">{error}</div>
        )}
        {!loading && !error && visible.length === 0 && (
          <div className="queue-empty t-body-sm">
            {query
              ? `No registrations match “${query}”.`
              : "There are no orphanage registrations awaiting review."}
          </div>
        )}
        {!loading &&
          !error &&
          visible.map((registration) => (
            <QueueCard
              key={registration.id}
              registration={registration}
              active={registration.id === selectedId}
              onSelect={() => onSelect(registration.id)}
            />
          ))}
      </div>

      <div className="pagination t-label-sm">
        Showing {visible.length} of {registrations.length} under-review registrations
      </div>
    </div>
  );
}

/* ==========================================================================
   Inspector column
   ========================================================================== */

function InstitutionProfile({ registration }) {
  const safeguardingAccepted = registration.safeguardingPolicyAccepted === true;
  const acceptedDate = registration.safeguardingPolicyAcceptedAt
    ? new Date(registration.safeguardingPolicyAcceptedAt)
    : null;
  const acceptedAt = !acceptedDate
    ? "Not recorded"
    : Number.isNaN(acceptedDate.getTime())
      ? "Invalid timestamp"
      : acceptedDate.toLocaleString();

  return (
    <div className="profile">
      <div className="profile__top">
        <div className="profile__identity">
          <div className="profile__photo profile__photo--placeholder" aria-hidden="true">
            <Icon name="home_work" size={34} />
          </div>
          <div className="profile__info">
            <div className="profile__name-row">
              <h2 className="t-headline-md c-on-surface is-bold">
                {registration.officialLegalName || "Unnamed orphanage"}
              </h2>
              <Pill tone="teal" icon="verified_user" iconSize={15} large>
                {registration.status || "UNDER_REVIEW"}
              </Pill>
            </div>
            <p className="profile__legal t-body-sm">
              Legal name: <strong>{registration.officialLegalName || "Not provided"}</strong>
            </p>
            <div className="profile__ids t-label-sm">
              <span className="profile__id">
                <Icon name="badge" size={16} className="c-tertiary" />
                Registration #: <strong>{registration.registrationNumber || "Not provided"}</strong>
              </span>
              <span className="profile__id">
                <Icon name="groups" size={16} className="c-secondary" />
                Licensed capacity: <strong>{registration.licensedChildCapacity ?? "Not provided"}</strong>
              </span>
            </div>
          </div>
        </div>

        <div className="match-box">
          <div className="match-box__icon">
            <Icon name={safeguardingAccepted ? "verified_user" : "policy"} size={20} />
          </div>
          <span className="t-headline-sm c-tertiary is-bold">
            {safeguardingAccepted ? "Accepted" : "Pending"}
          </span>
          <span className="match-box__label t-label-sm">Safeguarding policy</span>
        </div>
      </div>

      <div className="contact-ribbons">
        {[
          { icon: "person", text: registration.directorFullName || "Director not provided" },
          { icon: "call", text: registration.directPhoneNumber || "Phone not provided" },
          { icon: "mail", text: registration.officialWorkEmail || "Email not provided" },
          { icon: "pin_drop", text: registration.physicalFacilityAddress || "Address not provided" },
          { icon: "policy", text: `Safeguarding acceptance recorded: ${acceptedAt}` },
        ].map((c) => (
          <div className="contact-ribbon t-body-sm" key={c.icon}>
            <Icon name={c.icon} size={14} className="contact-ribbon__icon" />
            <span className="contact-ribbon__text">{c.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function DocumentPreview({ document }) {
  const [previewFailed, setPreviewFailed] = useState(false);
  const previewUrl = getOrphanageDocumentUrl(document);
  const fileName =
    document.originalFileName ||
    document.storage_path ||
    document.fileUrl ||
    "";
  const normalizedFileName = fileName.toLowerCase().split(/[?#]/)[0];
  const isImage =
    document.contentType?.startsWith("image/") ||
    /\.(avif|gif|jpe?g|png|svg|webp)$/.test(normalizedFileName);
  const isPdf =
    document.contentType === "application/pdf" ||
    /\.pdf$/.test(normalizedFileName);

  return (
    <div className="doc-placeholder doc-preview">
      <div className="doc-preview__heading">
        <div>
          <span className="t-label-sm c-variant">{document.documentType}</span>
          <h3 className="t-title-md c-on-surface is-bold">
            {document.originalFileName || "Registration document"}
          </h3>
          <span className="t-body-sm">
            {document.contentType || "Unknown file type"} · {formatFileSize(document.fileSize)}
          </span>
        </div>
        <Pill tone={document.verificationStatus === "APPROVED" ? "green" : "neutral"}>
          {document.verificationStatus || "PENDING"}
        </Pill>
      </div>
      {previewUrl && isImage && !previewFailed && (
        <img
          className="doc-preview__image"
          src={previewUrl}
          alt={document.originalFileName || document.documentType}
          onError={() => setPreviewFailed(true)}
        />
      )}
      {previewUrl && isPdf && !previewFailed && (
        <iframe
          className="doc-preview__frame"
          src={previewUrl}
          title={document.originalFileName || document.documentType}
          onError={() => setPreviewFailed(true)}
        />
      )}
      {previewUrl && !previewFailed && !isImage && !isPdf && (
        <div className="doc-preview__unsupported">
          <Icon name="description" size={36} />
          <span>Preview is unavailable for this file type.</span>
        </div>
      )}
      {previewFailed && (
        <div className="doc-preview__unsupported" role="status">
          <Icon name="error" size={36} />
          <span>
            The document preview could not be loaded. Check that the backend serves this file URL.
          </span>
        </div>
      )}
      {previewUrl ? (
        <a
          className="doc-preview__open t-label-md"
          href={previewUrl}
          target="_blank"
          rel="noreferrer"
        >
          <Icon name="open_in_new" size={16} />
          Open document in a new tab
        </a>
      ) : (
        <span className="t-body-sm" role="status">
          No document URL was provided by the server.
        </span>
      )}
    </div>
  );
}

/* Checklist + admin note + decision bar share one piece of state ----------- */

function ChecklistAndDecision({ registration, onApproved, onDeclined, busy }) {
  const [items, setItems] = useState(INITIAL_CHECKLIST);
  const [notes, setNotes] = useState("");
  const [toast, setToast] = useState(null);

  const checkedCount = items.filter((i) => i.checked).length;
  const allChecked = checkedCount === items.length;

  const toggle = (id) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i)));

  const approve = async () => {
    try {
      await onApproved(registration.id);
    } catch (error) {
      setToast({ tone: "error", msg: error.message });
    }
  };

  const decline = async () => {
    const confirmed = window.confirm(
      `Decline and permanently delete the registration for ${
        registration.officialLegalName || "this orphanage"
      } and its uploaded documents?`
    );
    if (!confirmed) return;

    try {
      await onDeclined(registration.id);
    } catch (error) {
      setToast({ tone: "error", msg: error.message });
    }
  };

  return (
    <>
      <div className="checklist">
        <div className="checklist__head">
          <div>
            <h4 className="t-title-md c-on-surface is-bold">Registration Review Checklist</h4>
            <p className="checklist__sub t-body-sm">
              Review the submitted information and documents before making a decision.
            </p>
          </div>
          <span className={`checklist__badge t-label-sm ${allChecked ? "checklist__badge--done" : ""}`}>
            {checkedCount} of {items.length} Checked
          </span>
        </div>

        <div className="checklist__grid">
          {items.map((item) => (
            <label
              key={item.id}
              className="check-item"
            >
              <input
                className="check-item__box"
                type="checkbox"
                checked={item.checked}
                onChange={() => toggle(item.id)}
              />
              <div className="check-item__text">
                <div className="check-item__title-row">
                  <span className="check-item__title t-label-md c-on-surface">{item.title}</span>
                </div>
                <span className="check-item__desc t-body-sm">{item.desc}</span>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className="decision">
        <div className="decision__note">
          <div className="decision__note-head">
            <label className="decision__note-label t-label-md c-on-surface" htmlFor="adminNotes">
              <Icon name="rate_review" size={16} className="c-primary" />
              Reviewer notes (not saved by the registration API):
            </label>
            <span className="decision__note-hint t-label-sm">Visible to KindNest Audit Committee</span>
          </div>
          <textarea
            id="adminNotes"
            className="decision__textarea"
            rows={2}
            placeholder="Enter internal inspection notes or special provisions..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div className="decision__bar">
          <div className="decision__secondary">
            <button
              type="button"
              className="btn btn--soft t-label-md"
              onClick={decline}
              disabled={busy}
            >
              <Icon name="delete" size={18} className="c-error" />
              Decline &amp; Delete
            </button>
          </div>

          <button
            type="button"
            className={`btn btn--primary t-label-md ${busy ? "btn--processing" : ""}`}
            onClick={approve}
            disabled={busy}
          >
            {busy ? (
              <>
                <Icon name="sync" size={20} className="is-spinning" />
                <span>Saving decision...</span>
              </>
            ) : (
              <>
                <Icon name="check_circle" size={20} />
                <span>Approve Registration</span>
              </>
            )}
          </button>
        </div>

        {toast && (
          <div
            className={`toast t-label-sm ${toast.tone === "error" ? "toast--error" : ""}`}
            role="status"
          >
            <Icon name={toast.tone === "error" ? "error" : "check_circle"} size={18} />
            <span>{toast.msg}</span>
          </div>
        )}
      </div>
    </>
  );
}

/* ==========================================================================
   Audit trail
   ========================================================================== */

function AuditTrail({ rows }) {
  return (
    <div className="audit">
      <div className="audit__head">
        <div>
          <div className="audit__title-row">
            <h3 className="t-headline-sm c-on-surface is-bold">
              Decisions in This Session
            </h3>
          </div>
          <p className="audit__sub t-body-sm">
            Approvals and declines made during this admin session.
          </p>
        </div>
      </div>

      <div className="audit__scroll">
        <table className="audit__table">
          <thead>
            <tr>
              <th>Timestamp (UTC)</th>
              <th>Orphanage / Home</th>
              <th>Action Taken</th>
              <th>Adjudicator</th>
              <th>Disbursement Tier</th>
              <th>Audit Cryptographic Reference</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className={`audit__row ${r.isNew ? "audit__row--new" : ""}`}>
                <td className={`audit__time ${r.isNew ? "audit__time--new" : ""}`}>{r.time}</td>
                <td>
                  <div className="audit__home">
                    <span className={`audit__dot audit__dot--${r.dot}`} />
                    {r.home}
                  </div>
                </td>
                <td>
                  <Pill tone={r.action.tone} icon={r.action.icon} iconSize={13} large>
                    {r.action.label}
                  </Pill>
                </td>
                <td className="audit__admin">{r.adjudicator}</td>
                <td>
                  <span
                    className={`audit__tier ${
                      r.tier.style ? `audit__tier--${r.tier.style}` : ""
                    }`}
                  >
                    {r.tier.label}
                  </span>
                </td>
                <td>
                  <span className={`audit__ref ${r.isNew ? "audit__ref--new" : ""}`}>{r.ref}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ==========================================================================
   Footer
   ========================================================================== */

// function Footer() {
//   return (
//     <footer className="footer">
//       <div className="footer__inner">
//         <div className="footer__guarantee">
//           <div className="footer__guarantee-left">
//             <Icon name="verified_user" size={30} className="c-tertiary" />
//             <div>
//               <p className="t-title-md c-on-surface">100% Vetted Orphanage Verification Guarantee</p>
//               <p className="footer__guarantee-text t-body-sm">
//                 Every institution undergoes comprehensive on-site audits, legal license validation, and
//                 continuous transparent accounting.
//               </p>
//             </div>
//           </div>
//           <Pill tone="green" icon="check_circle" iconSize={16} large>
//             Accredited Global NGO Partner
//           </Pill>
//         </div>

//         <div className="footer__grid">
//           <div>
//             <div className="footer__brand">
//               <span className="t-headline-sm c-primary">KindNest</span>
//             </div>
//             <p className="footer__blurb t-body-sm">
//               Empowering vulnerable children through direct, accountable, and transparent donor
//               partnerships worldwide.
//             </p>
//           </div>

//           {FOOTER_COLUMNS.map((col) => (
//             <div key={col.heading}>
//               <p className="footer__heading t-label-md">{col.heading}</p>
//               <ul className="footer__list">
//                 {col.links.map((l) => (
//                   <li key={l.label} className="t-body-sm">
//                     <a href="#">{l.label}</a>
//                   </li>
//                 ))}
//               </ul>
//             </div>
//           ))}

//           <div>
//             <p className="footer__heading t-label-md">Direct Support</p>
//             <p className="footer__support-text t-body-sm">Questions about a verified project?</p>
//             <a className="footer__help-btn t-label-md" href="#">
//               Contact Helpdesk
//             </a>
//           </div>
//         </div>

//         <div className="footer__bottom">
//           <p className="t-body-sm">© 2024 KindNest Foundation. Certified 501(c)(3) Nonprofit.</p>
//           <div className="footer__legal t-label-sm">
//             <a href="#">Transparency</a>
//             <a href="#">Child Safety</a>
//             <a href="#">Privacy &amp; Terms</a>
//           </div>
//         </div>
//       </div>
//     </footer>
//   );
// }

/* ==========================================================================
   Page
   ========================================================================== */

export default function VerificationDesk() {
  const [registrations, setRegistrations] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [auditRows, setAuditRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const refreshRegistrations = useCallback(async () => {
    setRefreshing(true);
    setError("");
    try {
      const result = await getUnderReviewRegistrations();
      setRegistrations(result);
      setSelectedId((currentId) =>
        result.some((registration) => registration.id === currentId)
          ? currentId
          : result[0]?.id ?? null
      );
    } catch (requestError) {
      setError(requestError.message || "Could not load registrations.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getUnderReviewRegistrations()
      .then((result) => {
        if (!active) return;
        setRegistrations(result);
        setSelectedId(result[0]?.id ?? null);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Could not load registrations.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const selectedRegistration = registrations.find(
    (registration) => registration.id === selectedId
  );

  const handleDecision = async (id, decision) => {
    setBusy(true);
    setActionMessage("");
    try {
      if (decision === "approve") {
        await approveOrphanageRegistration(id);
      } else {
        await declineOrphanageRegistration(id);
      }

      const registration = registrations.find((item) => item.id === id);
      const remainingRegistrations = registrations.filter((item) => item.id !== id);
      setRegistrations(remainingRegistrations);
      setSelectedId((currentId) =>
        currentId === id ? remainingRegistrations[0]?.id ?? null : currentId
      );
      setActionMessage(
        decision === "approve"
          ? `${registration?.officialLegalName || "Registration"} approved successfully.`
          : `${registration?.officialLegalName || "Registration"} declined and deleted.`
      );

      setAuditRows((rows) => [
        {
          id: `${decision}-${id}-${Date.now()}`,
          isNew: true,
          time: new Date().toLocaleString(),
          home: registration?.officialLegalName || "Orphanage registration",
          dot: decision === "approve" ? "green" : "red",
          action: {
            label: decision === "approve" ? "Approved" : "Declined & Deleted",
            icon: decision === "approve" ? "verified" : "delete",
            tone: decision === "approve" ? "green" : "error",
          },
          adjudicator: "Current admin session",
          tier: { label: "Not applicable" },
          ref: registration?.id || id,
        },
        ...rows,
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Navbar showMessages={false} />

      <main className="main">
        <div className="page">
          <TitleBar onRefresh={refreshRegistrations} refreshing={refreshing} />
          <KpiGrid registrations={registrations} />

          {actionMessage && (
            <div className="queue-empty t-body-sm" role="status">
              {actionMessage}
            </div>
          )}

          <div className="workspace">
            <QueueColumn
              registrations={registrations}
              selectedId={selectedId}
              onSelect={setSelectedId}
              loading={loading}
              error={error}
            />

            {selectedRegistration ? (
              <div className="col col--inspector">
                <InstitutionProfile registration={selectedRegistration} />
                <DocumentInspector
                  key={selectedRegistration.id}
                  registration={selectedRegistration}
                  onApproved={(id) => handleDecision(id, "approve")}
                  onDeclined={(id) => handleDecision(id, "decline")}
                  busy={busy}
                />
              </div>
            ) : (
              <div className="col col--inspector">
                <div className="queue-empty t-body-sm">
                  {loading
                    ? "Loading registration details…"
                    : error
                      ? "Registration details are unavailable until the server connection is restored."
                      : "Select an under-review registration to inspect its details."}
                </div>
              </div>
            )}
          </div>

          {auditRows.length > 0 && <AuditTrail rows={auditRows} />}
        </div>
      </main>

      <Footer />
    </>
  );
}

function DocumentInspector({ registration, onApproved, onDeclined, busy }) {
  const [tab, setTab] = useState(0);
  const documents = registration.documents ?? [];
  const selectedDocument = documents[tab];
  const selectedDocumentUrl = selectedDocument
    ? getOrphanageDocumentUrl(selectedDocument)
    : null;

  return (
    <div className="inspector">
      {documents.length > 0 && (
        <div className="doc-tabs-bar">
          <div className="doc-tabs">
            {documents.map((document, index) => {
              const active = index === tab;
              return (
                <button
                  key={document.id || `${document.documentType}-${index}`}
                  type="button"
                  className={`doc-tab t-label-md ${active ? "doc-tab--active" : ""}`}
                  onClick={() => setTab(index)}
                >
                  <Icon
                    name="description"
                    size={18}
                    className={active ? "c-tertiary" : ""}
                  />
                  {document.documentType || document.originalFileName || `Document ${index + 1}`}
                </button>
              );
            })}
          </div>
          {selectedDocumentUrl && (
            <div className="doc-toolbar">
              <a
                className="doc-toolbar__btn"
                    href={selectedDocumentUrl}
                target="_blank"
                rel="noreferrer"
                title="Open document"
              >
                <Icon name="open_in_new" size={18} />
              </a>
              <a
                className="doc-toolbar__btn"
                href={selectedDocumentUrl}
                download={selectedDocument.originalFileName || true}
                title="Download document"
              >
                <Icon name="download" size={18} />
              </a>
            </div>
          )}
        </div>
      )}

      <div className="doc-canvas">
        {selectedDocument ? (
          <DocumentPreview
            key={selectedDocument.id || selectedDocument.fileUrl || selectedDocument.originalFileName}
            document={selectedDocument}
          />
        ) : (
          <div className="doc-placeholder">
            <Icon name="folder_off" size={40} />
            <span className="t-title-md c-on-surface">No documents uploaded</span>
            <span className="t-body-sm">
              The server did not return any supporting documents for this registration.
            </span>
          </div>
        )}
      </div>

      <ChecklistAndDecision
        registration={registration}
        onApproved={onApproved}
        onDeclined={onDeclined}
        busy={busy}
      />
    </div>
  );
}