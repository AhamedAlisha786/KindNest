import { useCallback, useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import './DonorDashboard.css';
import DonorMessages from "./DonorMessages";
import AuditCompliance from "./AuditCompliance";
import Navbar from "./components/Navbar";
import { useAuth } from "./ContextApi/AuthContext";
import {
  createNeed,
  deleteNeed,
  getNeedInvoiceUrl,
  getNeedsByOrphanageId,
  getOrphanageById,
  updateNeed,
} from "./api";
import { formatINR } from "./currency";

export const NEED_CATEGORIES = {
  FOOD: {
    label: "Food & Nutrition",
    icon: "restaurant",
    categoryClass: "goods",
    secondary: "Food & Pantry",
  },
  CLOTHING: {
    label: "Clothing",
    icon: "checkroom",
    categoryClass: "goods",
    secondary: "Clothing & Apparel",
  },
  SHELTER: {
    label: "Shelter & Warmth",
    icon: "cottage",
    categoryClass: "infrastructure",
    secondary: "Housing & Warmth",
  },
  EDUCATION: {
    label: "Education",
    icon: "school",
    categoryClass: "education",
    secondary: "Tech & Learning",
  },
  MEDICAL: {
    label: "Medical",
    icon: "medical_services",
    categoryClass: "urgent",
    secondary: "Healthcare & First Aid",
  },
  OTHER: {
    label: "Other",
    icon: "category",
    categoryClass: "goods",
    secondary: "General Support",
  },
};

function Icon({ children, className = "" }) {
  return (
    <span className={`material-symbols-outlined ${className}`}>
      {children}
    </span>
  );
}

const ledgerRows = [
  {
    date: "Today, 10:42 AM",
    id: "TX-TX8901",
    donor: "Marcus & Elena Vance",
    initials: "MK",
    donorType: "Verified Recurring Donor",
    gift: "₹500 Monetary Transfer",
    allocation: "Thermal Bedding Fund",
    courier: "Direct ACH Escrow",
    status: "Disbursed to Bank",
    statusClass: "success",
    action: "Send Note",
  },
  {
    date: "Yesterday, 3:15 PM",
    id: "TX-TX8894",
    donor: "TechCares Foundation Austin",
    initials: "TC",
    donorType: "Corporate Match Partner",
    gift: "6 Refurbished Laptops",
    allocation: "STEM Robotics Lab",
    courier: "Austin Courier Express",
    tracking: "KN-7782-TX",
    status: "Handover Confirmed",
    statusClass: "success",
    action: "Upload Proof",
  },
  {
    date: "Nov 12, 2024",
    id: "TX-TX8872",
    donor: "Anonymous Benefactor",
    initials: "A",
    donorType: "Private Philanthropy",
    gift: "14 Tins Organic Baby Formula",
    allocation: "Infant Care Nursery",
    courier: "FedEx Express",
    tracking: "7892-0012-9841",
    status: "En Route",
    statusClass: "shipping",
    action: "View Order",
  },
];

const sidebarItems = [
  ["Overview Dashboard", "dashboard"],
  ["Impact Updates", "campaign"],
  ["Sanctuary Profile", "manage_accounts"],
  ["Audit & Compliance", "verified_user"],
  ["Donor Messages", "mail"],
];

function CampaignCard({ campaign, onEdit, onDelete, isDeleting }) {
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const descriptionWords = campaign.description.trim().split(/\s+/).filter(Boolean);
  const hasLongDescription = descriptionWords.length > 100;
  const hasInvoiceImage =
    campaign.invoiceUrl && campaign.invoiceContentType?.startsWith("image/");
  const description = hasLongDescription && !isDescriptionExpanded
    ? `${descriptionWords.slice(0, 100).join(" ")}…`
    : campaign.description;

  return (
    <article className="campaign-card">
      <div className="campaign-top">
        <div className="campaign-tags">
          <span className={`campaign-tag ${campaign.categoryClass}`}>
            <Icon>{campaign.icon}</Icon>
            {campaign.category}
          </span>
          <span className="secondary-tag">{campaign.secondary}</span>
        </div>

        <span className="created-date">{campaign.created}</span>
      </div>

      <h3>{campaign.title}</h3>
      <div
        className={`campaign-detail${hasInvoiceImage ? " campaign-detail--with-image" : ""}`}
      >
        <div className="campaign-detail-copy">
          <p className="campaign-description">{description}</p>
          {hasLongDescription && (
            <button
              type="button"
              className="campaign-description-toggle"
              aria-expanded={isDescriptionExpanded}
              onClick={() => setIsDescriptionExpanded((expanded) => !expanded)}
            >
              {isDescriptionExpanded ? "Read less" : "Read more"}
            </button>
          )}
          {campaign.invoiceUrl && !hasInvoiceImage && (
            <a
              className="campaign-invoice-link"
              href={campaign.invoiceUrl}
              target="_blank"
              rel="noreferrer"
            >
              <Icon>attach_file</Icon>
              View attached invoice
            </a>
          )}
        </div>
        {hasInvoiceImage && (
          <a
            className="campaign-invoice-preview"
            href={campaign.invoiceUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open invoice image for ${campaign.title}`}
          >
            <img
              src={campaign.invoiceUrl}
              alt={`Invoice for ${campaign.title}`}
              loading="lazy"
            />
            <span>View image</span>
          </a>
        )}
      </div>

      <div className="funding-summary">
        <div>
          <strong>{campaign.raised}</strong>
          <span>of {campaign.goal}</span>
        </div>

        <b>{campaign.percentage}% {campaign.categoryClass === "goods" ? "Delivered" : "Funded"}</b>
      </div>

      <div className="progress-track">
        <span
          className={campaign.progressClass}
          style={{ width: `${campaign.percentage}%` }}
        />
      </div>

      <div className="campaign-meta">
        <span>
          <Icon>group</Icon>
          {campaign.supporter}
        </span>

        <b>{campaign.remaining}</b>
      </div>

      <div className="campaign-footer">
        <span>
          <Icon>{campaign.categoryClass === "goods" ? "check_circle" : "receipt_long"}</Icon>
          {campaign.vendor}
        </span>

        <div>
          <button
            type="button"
            className="light-button"
            onClick={() => onEdit(campaign.source)}
          >
            <Icon>edit</Icon>
            Edit
          </button>
          <button
            type="button"
            className="danger-button"
            onClick={() => onDelete(campaign.source)}
            disabled={isDeleting}
          >
            <Icon>delete</Icon>
            {isDeleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </article>
  );
}

function KpiCard({ label, value, note, icon, tone, badge }) {
  return (
    <article className="kpi-card">
      <div>
        <span className="kpi-label">{label}</span>
        <strong>{value}</strong>

        {badge && <em>{badge}</em>}

        <p>
          <Icon>{icon === "lock_open" ? "lock_open" : icon}</Icon>
          {note}
        </p>
      </div>

      <div className={`kpi-icon ${tone}`}>
        <Icon>{icon}</Icon>
      </div>
    </article>
  );
}

function NeedForm({
  orphanageId,
  accessToken,
  onNeedCreated,
  editingNeed,
  onCancelEdit,
}) {
  const [requestType, setRequestType] = useState(() =>
    String(editingNeed?.requestType || "").toLowerCase().includes("physical")
      ? "Physical_Items"
      : "Direct_Funds"
  );
  const [urgency, setUrgency] = useState(() => {
    const value = String(editingNeed?.urgency || "").toLowerCase();
    if (value.includes("critical") || value.includes("urgent")) return "critical";
    if (value.includes("high")) return "High_pripority";
    return editingNeed ? "Routine" : "High_pripority";
  });
  const [attachments, setAttachments] = useState([]);
  const [uploadError, setUploadError] = useState("");
  const [submissionError, setSubmissionError] = useState("");
  const [submissionSuccess, setSubmissionSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const addAttachments = (fileList) => {
    const acceptedFiles = [];
    const rejectedFiles = [];

    Array.from(fileList).forEach((file) => {
      if (!/\.(pdf|jpe?g|png)$/i.test(file.name)) {
        rejectedFiles.push(`${file.name}: use a PDF, JPG, or PNG file.`);
      } else if (file.size > 15 * 1024 * 1024) {
        rejectedFiles.push(`${file.name}: files must be 15 MB or smaller.`);
      } else {
        acceptedFiles.push(file);
      }
    });

    setAttachments((currentFiles) => [
      ...currentFiles,
      ...acceptedFiles.filter(
        (file) =>
          !currentFiles.some(
            (currentFile) =>
              currentFile.name === file.name &&
              currentFile.size === file.size &&
              currentFile.lastModified === file.lastModified
          )
      ),
    ]);
    setUploadError(rejectedFiles.join(" "));
    setSubmissionError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmissionError("");
    setSubmissionSuccess("");

    if (!orphanageId) {
      setSubmissionError("Your session does not have an orphanage ID. Please log in again.");
      return;
    }

    const form = event.currentTarget;
    const needRequest = {
      title: form["campaign-title"].value.trim(),
      category: form["category"].value,
      targetBudget: Number(form["budget"].value),
      urgency,
      requestType,
      impactStatement: form["impact-statement"].value.trim(),
    };

    const invoiceFile = attachments[0] ?? null;

    setIsSubmitting(true);
    try {
      if (editingNeed) {
        await updateNeed(editingNeed.id, needRequest, invoiceFile, accessToken);
        setSubmissionSuccess("Need updated successfully.");
        onCancelEdit?.();
      } else {
        await createNeed(orphanageId, needRequest, invoiceFile, accessToken);
        setSubmissionSuccess("Need submitted successfully and is pending audit review.");
        form.reset();
        setAttachments([]);
        setRequestType("Direct_Funds");
        setUrgency("High_pripority");
      }

      await onNeedCreated?.();
    } catch (error) {
      setSubmissionError(
        error instanceof Error
          ? error.message
          : `Could not ${editingNeed ? "update" : "submit"} the need. Please try again.`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="need-column">
      <form className="need-form" onSubmit={handleSubmit}>
        <div className="need-form-header">
          <div>
            <span>Fast Escrow Onboarding</span>
            <h2>{editingNeed ? "Edit Need" : "Create a Verified Need"}</h2>
            <p>
              {editingNeed
                ? "Update the request details. Existing invoice stays attached unless replaced."
                : "Requests are reviewed by automated fraud-check algorithms within 60 minutes."}
            </p>
          </div>

          <div className="form-shield">
            <Icon>shield_with_heart</Icon>
          </div>
        </div>

        <label className="form-label">Request Type</label>

        <div className="request-toggle">
          <button
            type="button"
            className={requestType === "Direct_Funds" ? "active" : ""}
            onClick={() => setRequestType("Direct_Funds")}
          >
            Direct Funds
          </button>

          <button
            type="button"
            className={requestType === "Physical_Items" ? "active" : ""}
            onClick={() => setRequestType("Physical_Items")}
          >
            Physical Goods / Wishlist
          </button>
        </div>

        <label className="form-label" htmlFor="campaign-title">
          Campaign / Item Title
        </label>
        <input
          id="campaign-title"
          name="campaign-title"
          className="form-input"
          placeholder="e.g. 50 Winter Coats for Youths Aged 6–12"
          defaultValue={editingNeed?.title || ""}
          required
        />

        <div className="form-two-columns">
          <div>
            <label className="form-label" htmlFor="category">
              Category
            </label>
            <select
              id="category"
              name="category"
              className="form-input"
              defaultValue={editingNeed?.category || "FOOD"}
            >
              <option value="FOOD">Food &amp; Nutrition</option>
              <option value="CLOTHING">Clothing</option>
              <option value="SHELTER">Shelter &amp; Warmth</option>
              <option value="EDUCATION">Education</option>
              <option value="MEDICAL">Medical &amp; Healthcare</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div>
            <label className="form-label" htmlFor="budget">
              Target Budget (INR)
            </label>
            <input
              id="budget"
              className="form-input"
              type="number"
              placeholder="2,500"
              name="budget"
              defaultValue={editingNeed?.targetBudget || ""}
              required
            />
          </div>
        </div>

        <label className="form-label">Urgency Priority</label>

        <div className="urgency-grid">
          {[
            ["Routine", "Routine"],
            ["High_pripority", "High Priority"],
            ["critical", "48h Critical"],
          ].map(([value, label]) => (
            <label
              key={value}
              className={urgency === value ? "selected" : ""}
            >
              <input
                type="radio"
                name="urgency"
                value={value}
                checked={urgency === value}
                onChange={() => setUrgency(value)}
              />
              {label}
            </label>
          ))}
        </div>

        <input
          ref={fileInputRef}
          id="need-attachments"
          className="need-upload-input"
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          multiple
          onChange={(event) => {
            addAttachments(event.target.files);
            event.target.value = "";
          }}
        />
        <button
          className={`upload-box${isDragging ? " is-dragging" : ""}`}
          type="button"
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            addAttachments(event.dataTransfer.files);
          }}
          aria-describedby="need-upload-help"
        >
          <Icon>upload_file</Icon>
          <strong>Drag &amp; drop PDF or quote screenshot</strong>
          <span id="need-upload-help">Browse files · PDF, JPG, PNG · up to 15 MB each</span>
        </button>
        {editingNeed?.invoiceOriginalFileName && (
          <p className="need-upload-caption">
            Current invoice:{" "}
            <a
              href={getNeedInvoiceUrl(editingNeed)}
              target="_blank"
              rel="noreferrer"
            >
              {editingNeed.invoiceOriginalFileName}
            </a>
          </p>
        )}
        {attachments.length > 0 && (
          <ul className="need-upload-files" aria-label="Attached files">
            {attachments.map((file) => (
              <li key={`${file.name}-${file.lastModified}-${file.size}`}>
                <span className="need-upload-file">
                  <Icon>description</Icon>
                  <span>
                    <strong>{file.name}</strong>
                    <small>{(file.size / (1024 * 1024)).toFixed(2)} MB</small>
                  </span>
                </span>
                <button
                  type="button"
                  className="need-upload-remove"
                  aria-label={`Remove ${file.name}`}
                  onClick={() =>
                    setAttachments((currentFiles) =>
                      currentFiles.filter(
                        (currentFile) =>
                          currentFile.name !== file.name ||
                          currentFile.size !== file.size ||
                          currentFile.lastModified !== file.lastModified
                      )
                    )
                  }
                >
                  <Icon>close</Icon>
                </button>
              </li>
            ))}
          </ul>
        )}
        {uploadError && (
          <p className="need-upload-error" role="alert">{uploadError}</p>
        )}
        <p className="need-upload-caption">
          {editingNeed
            ? "Choose a replacement invoice, or leave this empty to keep the current file."
            : "Only the first selected file is saved with the request."}
        </p>

        <label className="form-label" htmlFor="impact-statement">
          Youth Impact Statement
        </label>

        <textarea
          id="impact-statement"
          className="form-input"
          name="impact-statement"
          rows="4"
          placeholder="Describe specifically how these funds or supplies directly benefit the residing children..."
          defaultValue={editingNeed?.impactStatement || ""}
          required
        />

        <div className="form-notice">
          <Icon>info</Icon>
          <p>
            By publishing, this campaign triggers KindNest direct vendor
            verification. Funds remain in escrow until disbursement receipts
            are matched.
          </p>
        </div>

        {submissionError && (
          <p className="need-upload-error" role="alert">{submissionError}</p>
        )}
        {submissionSuccess && (
          <p className="need-upload-success" role="status">{submissionSuccess}</p>
        )}

        <div className={`need-form-actions${editingNeed ? " is-editing" : ""}`}>
          {editingNeed && (
            <button
              className="cancel-need-edit"
              type="button"
              onClick={onCancelEdit}
              disabled={isSubmitting}
            >
              Cancel
            </button>
          )}
          <button className="submit-need-button" type="submit" disabled={isSubmitting}>
            <Icon>{editingNeed ? "save" : "send"}</Icon>
            {isSubmitting
              ? editingNeed ? "Saving…" : "Submitting…"
              : editingNeed ? "Save Changes" : "Submit for Automated Audit Review"}
          </button>
        </div>
      </form>

      <div className="support-card">
        <div>
          <Icon>support_agent</Icon>
        </div>
        <p>
          <strong>Direct Escrow Liaison Support</strong>
          Questions about invoices or shipping courier tracking? Call partner
          hotline: (512) 555-NEST
        </p>
      </div>
    </div>
  );
}

function Ledger({ onSendNote }) {
  return (
    <section className="ledger-section">
      <div className="ledger-heading">
        <div>
          <span className="ledger-label">
            <Icon>history</Icon>
            Immutable Escrow Records
          </span>
          <h2>Received Donations &amp; Doorstep Delivery Ledger</h2>
          <p>Live tracking of monetary grants and courier care packages</p>
        </div>

        <div className="photo-callout">
          <Icon>add_a_photo</Icon>
          <span>
            <strong>Need photo confirmation?</strong>
            Uploading delivery proof unlocks your next grant cycle.
          </span>
        </div>
      </div>

      <div className="ledger-table-wrapper">
        <table className="ledger-table">
          <thead>
            <tr>
              <th>Date &amp; ID</th>
              <th>Donor / Contributor</th>
              <th>Gift Description</th>
              <th>Logistics &amp; Courier</th>
              <th>Escrow / Delivery Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {ledgerRows.map((row) => (
              <tr key={row.id}>
                <td>
                  <strong>{row.date}</strong>
                  <small>{row.id}</small>
                </td>

                <td>
                  <div className="donor-cell">
                    <span>{row.initials}</span>
                    <div>
                      <strong>{row.donor}</strong>
                      <small>{row.donorType}</small>
                    </div>
                  </div>
                </td>

                <td>
                  <strong>{row.gift}</strong>
                  <small>Allocated: {row.allocation}</small>
                </td>

                <td>
                  <strong>{row.courier}</strong>
                  {row.tracking && <small>TRACK: {row.tracking}</small>}
                </td>

                <td>
                  <span className={`status-pill ${row.statusClass}`}>
                    <Icon>
                      {row.statusClass === "shipping"
                        ? "local_shipping"
                        : "check_circle"}
                    </Icon>
                    {row.status}
                  </span>
                </td>

                <td>
                  <button
                    type="button"
                    className="ledger-action"
                    onClick={row.action === "Send Note" ? onSendNote : undefined}
                  >
                    {row.action === "Upload Proof" && <Icon>add_a_photo</Icon>}
                    {row.action}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="ledger-footer">
        <span>
          <Icon>lock</Icon>
          All financial dispatches are protected by KindNest 100% Escrow and
          backed by licensed 501(c)(3) oversight.
        </span>

        <a href="#audit">
          Download Complete 2024 Audit Log (CSV)
          <Icon>arrow_forward</Icon>
        </a>
      </div>
    </section>
  );
}

function DashboardOverview({
  onOpenMessages,
  orphanage,
  needs,
  orphanageId,
  accessToken,
  onNeedCreated,
  onNeedDeleted,
  needsError,
  onRetryNeeds,
}) {
  const [editingNeed, setEditingNeed] = useState(null);
  const [deletingNeedId, setDeletingNeedId] = useState(null);
  const [needActionError, setNeedActionError] = useState("");
  const [needFilter, setNeedFilter] = useState("all");
  const [needSearch, setNeedSearch] = useState("");
  const [needCategory, setNeedCategory] = useState("all");
  // Use live data where available, fall back to static values
  const name = orphanage?.officialLegalName || orphanage?.organizationName || orphanage?.orphanageName || "Grace Children's Sanctuary";
  const location = orphanage?.physicalFacilityAddress || orphanage?.facilityAddress || "Austin, TX";
  const director = orphanage?.directorFullName || orphanage?.directorName || "Dr. Sarah Jenkins";
  const licenseNumber = orphanage?.registrationNumber || "TX-DFPS-90214";
  const capacity = orphanage?.licensedChildCapacity || orphanage?.licensedCapacity || 48;

  const handleDeleteNeed = async (need) => {
    if (!window.confirm(`Delete "${need.title}"? This action cannot be undone.`)) {
      return;
    }

    setNeedActionError("");
    setDeletingNeedId(need.id);
    try {
      await deleteNeed(need.id, accessToken);
      onNeedDeleted?.(need.id);
      if (editingNeed?.id === need.id) {
        setEditingNeed(null);
      }
    } catch (error) {
      setNeedActionError(
        error instanceof Error ? error.message : "Could not delete this need."
      );
    } finally {
      setDeletingNeedId(null);
    }
  };

  // Map live needs to campaign cards
  const activeCampaigns = needs && needs.length > 0
    ? needs.map((need, index) => {
        const catConfig = NEED_CATEGORIES[need.category] || {
          label: need.category || "General Need",
          icon: "inventory_2",
          categoryClass: need.requestType === "goods" ? "goods" : "education",
          secondary: "General Support",
        };
        const urgency = String(need.urgency || "").toLowerCase();
        const isUrgent = /urgent|critical|high/.test(urgency);
        const requestType = String(need.requestType || "").toLowerCase();
        const isPhysical = /physical|item|goods/.test(requestType);
        const isDirect = /direct|fund|monetary/.test(requestType);
        const raisedAmount = Math.max(
          0,
          Number(need.raised ?? need.amountRaised ?? need.collectedAmount) || 0
        );
        const requestedAmount = Math.max(
          0,
          Number(need.targetBudget ?? need.goal) || 0
        );
        return {
          id: need.id || need.needId || `need-${index}`,
          source: need,
          category: isUrgent ? "Priority Need" : catConfig.label,
          categoryClass: isUrgent ? "urgent" : catConfig.categoryClass,
          secondary: catConfig.secondary,
          created: need.createdAt ? `Created ${new Date(need.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}` : "",
          title: need.title || "Unnamed Need",
          description: need.impactStatement || need.description || "",
          invoiceUrl: getNeedInvoiceUrl(need),
          invoiceContentType: need.invoiceContentType || "",
          raised: formatINR(raisedAmount),
          goal: formatINR(requestedAmount),
          raisedAmount,
          requestedAmount,
          isUrgent,
          isPhysical,
          isDirect,
          percentage: requestedAmount > 0
            ? Math.min(Math.round((raisedAmount / requestedAmount) * 100), 100)
            : 0,
          progressClass: "teal-progress",
          supporter: need.donorsCount ? `${need.donorsCount} Donors` : "0 Donors",
          remaining: requestedAmount > 0 && requestedAmount > raisedAmount
            ? `${formatINR(requestedAmount - raisedAmount)} remaining`
            : "",
          vendor: need.vendorNote || "",
          icon: isUrgent ? "hourglass_top" : catConfig.icon,
          action: "Manage Need",
        };
      })
    : [];
  const urgentCampaigns = activeCampaigns.filter((campaign) => campaign.isUrgent);
  const physicalCampaigns = activeCampaigns.filter((campaign) => campaign.isPhysical);
  const requestedValue = activeCampaigns.reduce(
    (total, campaign) => total + campaign.requestedAmount,
    0
  );
  const raisedValue = activeCampaigns.reduce(
    (total, campaign) => total + campaign.raisedAmount,
    0
  );
  const fundingProgress = requestedValue
    ? Math.min(Math.round((raisedValue / requestedValue) * 100), 100)
    : 0;
  const filteredCampaigns = activeCampaigns.filter((campaign) => {
    const matchesType =
      needFilter === "all" ||
      (needFilter === "urgent" && campaign.isUrgent) ||
      (needFilter === "physical" && campaign.isPhysical) ||
      (needFilter === "direct" && campaign.isDirect);
    const matchesCategory =
      needCategory === "all" ||
      String(campaign.source.category || "").toUpperCase() === needCategory;
    const searchText = [
      campaign.title,
      campaign.description,
      campaign.category,
      campaign.vendor,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    const matchesSearch = searchText.includes(needSearch.trim().toLowerCase());
    return matchesType && matchesCategory && matchesSearch;
  });

  const resetNeedFilters = () => {
    setNeedFilter("all");
    setNeedSearch("");
    setNeedCategory("all");
  };
  return (
    <>
      <section className="institution-hero">
        <div className="institution-top">
          <div className="institution-identity">
            <div className="institution-logo">
              <Icon>cottage</Icon>
              <span>
                <Icon>check</Icon>
              </span>
            </div>

            <div>
              <div className="institution-title">
                <h1>{name}</h1>
                <b>
                  <Icon>verified_user</Icon>
                  100% Vetted &amp; In Good Standing
                </b>
              </div>

              <p>
                {location} <i>•</i>{" "}
                <strong>Verified Level 1 Partner</strong> <i>•</i> DFPS
                License #{licenseNumber} <i>•</i> Director: {director}
              </p>
            </div>
          </div>

          <div className="institution-actions">
            <button type="button">
              <Icon>inventory_2</Icon>
              Manage Inventory
            </button>

            <button type="button">
              <Icon>download</Icon>
              Compliance Certificate
            </button>

            <a href="#create-need-section">
              <Icon>add_circle</Icon>
              Post a New Need
            </a>
          </div>
        </div>

        <div className="kpi-grid">
          <KpiCard
            label="Active Needs"
            value={`${activeCampaigns.length} Open`}
            badge={urgentCampaigns.length > 0
              ? `${urgentCampaigns.length} Priority`
              : undefined}
            note="Across all request categories"
            icon="campaign"
            tone="coral"
          />

          <KpiCard
            label="Value Requested"
            value={formatINR(requestedValue)}
            note={`${formatINR(raisedValue)} raised so far`}
            icon="payments"
            tone="green"
          />

          <KpiCard
            label="Funding Progress"
            value={`${fundingProgress}%`}
            note="Of requested value raised"
            icon="trending_up"
            tone="teal"
          />

          <KpiCard
            label="Resident Youths"
            value={`${capacity} Children`}
            note="Ages 2 to 17 in residence"
            icon="diversity_1"
            tone="neutral"
          />
        </div>
      </section>

      <section className="campaign-area">
        <div className="campaign-column">
          <div className="campaign-heading">
            <div>
              <h2>Needs &amp; Campaign Oversight</h2>
              <p>Track funding, priority requests, and fulfillment progress</p>
            </div>
          </div>

          <div className="need-filter-bar">
            <div className="campaign-tabs" aria-label="Filter needs by type">
              {[
                ["all", `All (${activeCampaigns.length})`],
                ["urgent", `Priority (${urgentCampaigns.length})`],
                ["physical", `Physical Goods (${physicalCampaigns.length})`],
                ["direct", `Direct Funds (${activeCampaigns.filter((campaign) => campaign.isDirect).length})`],
              ].map(([filter, label]) => (
                <button
                  key={filter}
                  type="button"
                  className={needFilter === filter ? "active" : ""}
                  aria-pressed={needFilter === filter}
                  onClick={() => setNeedFilter(filter)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="need-filter-controls">
              <label className="need-search">
                <Icon>search</Icon>
                <input
                  type="search"
                  value={needSearch}
                  onChange={(event) => setNeedSearch(event.target.value)}
                  placeholder="Search needs or vendors"
                  aria-label="Search needs or vendors"
                />
              </label>
              <label className="need-category-filter">
                <select
                  value={needCategory}
                  onChange={(event) => setNeedCategory(event.target.value)}
                  aria-label="Filter by category"
                >
                  <option value="all">All categories</option>
                  {Object.entries(NEED_CATEGORIES).map(([category, config]) => (
                    <option key={category} value={category}>{config.label}</option>
                  ))}
                </select>
                <Icon>expand_more</Icon>
              </label>
            </div>
          </div>

          {needsError && (
            <div className="need-action-error" role="alert">
              <span>{needsError}</span>
              <button type="button" onClick={onRetryNeeds}>Retry</button>
            </div>
          )}
          {needActionError && (
            <div className="need-action-error" role="alert">
              <span>{needActionError}</span>
            </div>
          )}

          {filteredCampaigns.length > 0 ? (
            filteredCampaigns.map((campaign) => (
              <CampaignCard
                key={campaign.id || campaign.title}
                campaign={campaign}
                onEdit={(need) => {
                  setNeedActionError("");
                  setEditingNeed(need);
                  document.getElementById("create-need-section")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                }}
                onDelete={handleDeleteNeed}
                isDeleting={deletingNeedId === campaign.id}
              />
            ))
          ) : (
            <div className="campaign-empty-state">
              <Icon>inventory_2</Icon>
              <strong>{activeCampaigns.length ? "No needs match these filters." : "No needs published yet."}</strong>
              <p>{activeCampaigns.length ? "Try another search or clear the selected filters." : "Use the form to post your first need."}</p>
              {activeCampaigns.length > 0 && (
                <button type="button" className="light-button" onClick={resetNeedFilters}>
                  Clear filters
                </button>
              )}
            </div>
          )}
        </div>

        <div id="create-need-section">
          <NeedForm
            key={editingNeed?.id || "create-need"}
            orphanageId={orphanageId}
            accessToken={accessToken}
            onNeedCreated={onNeedCreated}
            editingNeed={editingNeed}
            onCancelEdit={() => setEditingNeed(null)}
          />
        </div>
      </section>

      <Ledger onSendNote={onOpenMessages} />
    </>
  );
}

export default function OrphanagePortal({ initialPage = "Overview Dashboard" }) {
  const [activePage, setActivePage] = useState(initialPage);
  const { userId, accessToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setActivePage(initialPage);
  }, [initialPage]);

  const [orphanage, setOrphanage] = useState(null);
  const [needs, setNeeds] = useState([]);
  const [needsError, setNeedsError] = useState("");

  const fetchNeeds = useCallback(async () => {
    if (!userId) return;
    try {
      const data = await getNeedsByOrphanageId(userId);
      setNeeds(data);
      setNeedsError("");
    } catch (error) {
      setNeedsError(
        error instanceof Error ? error.message : "Could not load your needs."
      );
      console.error("Could not load needs:", error);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) return;

    getOrphanageById(userId)
      .then(setOrphanage)
      .catch((err) => console.error("Could not load orphanage profile:", err));

    fetchNeeds();
  }, [userId, fetchNeeds]);

  const handleNeedDeleted = (needId) => {
    setNeeds((currentNeeds) =>
      currentNeeds.filter((need) => (need.id || need.needId) !== needId)
    );
  };

  const goTo = (page) => {
    setActivePage(page);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="portal-page">
      {/* ── Shared Navbar ── */}
      <Navbar
        activeLink="portal"
        avatarInitial="G"
        showVerifiedBadge
        showMessages={false}
        hasNotification
        donateHref="/needs"
      />

      <aside className="sidebar">
        <div>
          <p className="sidebar-title">Orphanage Management</p>

          <nav>
            {sidebarItems.map(([label, icon]) => (
              <a
                key={label}
                href={`#${label}`}
                className={activePage === label ? "active" : ""}
                onClick={(event) => {
                  event.preventDefault();
                  if (label === "Sanctuary Profile") {
                    navigate("/orphanage-profile");
                    return;
                  }
                  if (label === "Impact Updates") {
                    navigate("/impact");
                    return;
                  }
                  goTo(label);
                }}
              >
                <Icon>{icon}</Icon>
                {label}
              </a>
            ))}
          </nav>
        </div>

        <div className="partner-card">
          <strong>
            <Icon>verified_user</Icon>
            Verified Partner
          </strong>
          <p>
            ID: {orphanage?.registrationNumber || userId || "ORPH-2024-8841"}
            <br />
            Next audit: Oct 2024
          </p>
        </div>
      </aside>

      <main className="portal-main">
  {activePage === "Donor Messages" ? (
        <DonorMessages mode="orphanage" />
  ) : activePage === "Audit & Compliance" ? (
        <AuditCompliance
          orphanage={orphanage}
          needs={needs}
          orphanageId={userId}
          accessToken={accessToken}
        />
  ) : (
    <DashboardOverview
        onOpenMessages={() => goTo("Donor Messages")}
        orphanage={orphanage}
        needs={needs}
        orphanageId={userId}
        accessToken={accessToken}
        onNeedCreated={fetchNeeds}
        onNeedDeleted={handleNeedDeleted}
        needsError={needsError}
        onRetryNeeds={fetchNeeds}
      />
  )}
</main>
    
    </div>
  );
}