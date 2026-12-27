import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import { useAuth } from "./ContextApi/AuthContext";
import {
  addStaffMember,
  createFacility,
  createFacilityWithPhoto,
  deleteFacilityPhoto,
  deleteOrphanageProfilePhoto,
  getFacilitiesByRegistrationId,
  getOrphanageProfile,
  getStaffByRegistrationId,
  hasOrphanageProfileData,
  saveOrphanageProfile,
  updateFacility,
  updateStaffMember,
  uploadFacilityPhoto,
  uploadOrphanageProfilePhoto,
} from "./api";
import "./OrphanageProfile.css";

const PROFILE_DEFAULTS = {
  officialLegalName: "",
  registrationNumber: "",
  licensedChildCapacity: "",
  physicalFacilityAddress: "",
  directorFullName: "",
  officialWorkEmail: "",
  directPhoneNumber: "",
  foundedYear: "",
  campusAcreage: "",
  campusSetting: "",
  locationJurisdiction: "",
  websiteUrl: "",
  publicPitch: "",
  publicStory: "",
  mission: "",
  vision: "",
  primarySpecialization: "",
  currentResidents: "",
  residentAgeRange: "",
  minimumAge: "",
  maximumAge: "",
  publicVisibility: true,
  directorQuote: "",
  directorTitle: "",
  directorCredentials: "",
  licenseAgency: "",
  licenseIssueDate: "",
  licenseRenewalDate: "",
  taxId: "",
  registeredLegalEntityName: "",
  auditGrade: "",
  auditFirm: "",
  programSpendRatio: "",
  publicProfileImageUrl: "",
  publicSealImageUrl: "",
  directorPhotoUrl: "",
  space1Title: "",
  space1Description: "",
  space1ImageUrl: "",
  space2Title: "",
  space2Description: "",
  space2ImageUrl: "",
  space3Title: "",
  space3Description: "",
  space3ImageUrl: "",
  space4Title: "",
  space4Description: "",
  space4ImageUrl: "",
  publicReturnUrl: "",
  inspectionReportUrl: "",
  deliveryAddress: "",
  dropoffInstructions: "",
  receivingHours: "",
  deliveryContact: "",
  volunteerProgramEnabled: false,
  volunteerProgramUrl: "",
};
const IMAGE_FILE_KEYS = [
  "profilePhoto",
  "sealPhoto",
  "directorPhoto",
  "space1Photo",
  "space2Photo",
  "space3Photo",
  "space4Photo",
];
const FACILITY_SPACE_LIMIT = 4;
const EMPTY_IMAGE_FILES = Object.fromEntries(
  IMAGE_FILE_KEYS.map((field) => [field, null])
);

const TEXT_FIELDS = Object.keys(PROFILE_DEFAULTS).filter(
  (field) =>
    field !== "volunteerProgramEnabled" && field !== "publicVisibility"
);
const NAV_SECTIONS = [
  ["basic-information", "1. Basic Info & Mission", "edit_note"],
  ["media-spaces", "2. Media & Living Spaces", "photo_library"],
  ["licensing-compliance", "3. Licensing & Compliance", "verified_user"],
  ["care-team", "4. Care Team & Safety", "groups"],
  ["logistics-security", "5. Logistics & Security", "local_shipping"],
];

function getProfileValues(orphanage = {}, facilities = [], staff = []) {
  const teamMembers = staff.length
    ? staff
    : Array.isArray(orphanage.teamMembers)
      ? orphanage.teamMembers.filter(hasStaffRecordData)
      : [];
  const director = teamMembers.find((member) => member.isLeadership);
  const facilityValues = Object.fromEntries(
    Array.from({ length: FACILITY_SPACE_LIMIT }, (_, index) => {
      const number = index + 1;
      const facility = facilities[index] || {};
      return [
        `space${number}`,
        {
          Title: facility.name || "",
          Description: facility.description || "",
          ImageUrl: facility.photoUrl || "",
        },
      ];
    }).flatMap(([prefix, values]) =>
      Object.entries(values).map(([field, value]) => [`${prefix}${field}`, value])
    )
  );
  const minimumAge = orphanage.minimumAge ?? "";
  const maximumAge = orphanage.maximumAge ?? "";
  const ageRange =
    minimumAge !== "" || maximumAge !== ""
      ? `${minimumAge !== "" ? minimumAge : "?"}–${maximumAge !== "" ? maximumAge : "?"} years`
      : "";

  return {
    ...PROFILE_DEFAULTS,
    ...Object.fromEntries(
      TEXT_FIELDS.map((field) => [field, orphanage[field] ?? ""])
    ),
    ...facilityValues,
    officialLegalName:
      orphanage.displayName ||
      orphanage.officialLegalName ||
      orphanage.organizationName ||
      orphanage.orphanageName ||
      "",
    licensedChildCapacity:
      orphanage.totalCapacity ??
      orphanage.licensedChildCapacity ??
      orphanage.licensedCapacity ??
      "",
    publicPitch: orphanage.shortDescription ?? orphanage.publicPitch ?? "",
    publicStory: orphanage.aboutUs ?? orphanage.publicStory ?? "",
    officialWorkEmail:
      orphanage.publicEmail ??
      orphanage.officialWorkEmail ??
      orphanage.email ??
      "",
    directPhoneNumber:
      orphanage.publicPhone ??
      orphanage.directPhoneNumber ??
      orphanage.phoneNumber ??
      "",
    publicProfileImageUrl:
      orphanage.profilePhotoUrl ?? orphanage.publicProfileImageUrl ?? "",
    publicSealImageUrl: orphanage.logoUrl ?? orphanage.publicSealImageUrl ?? "",
    physicalFacilityAddress:
      orphanage.physicalFacilityAddress ||
      orphanage.facilityAddress ||
      orphanage.address ||
      "",
    directorFullName:
      orphanage.directorFullName ||
      orphanage.directorName ||
      director?.name ||
      [director?.firstName, director?.lastName].filter(Boolean).join(" "),
    directorTitle: orphanage.directorTitle ?? "",
    directorCredentials: orphanage.directorCredentials ?? "",
    directorPhotoUrl: orphanage.directorPhotoUrl ?? "",
    directorQuote: orphanage.directorQuote ?? "",
    foundedYear: orphanage.foundedYear ?? "",
    campusAcreage: orphanage.campusAcreage ?? "",
    campusSetting: orphanage.campusSetting ?? "",
    websiteUrl: orphanage.websiteUrl ?? "",
    mission: orphanage.mission ?? "",
    vision: orphanage.vision ?? "",
    primarySpecialization: orphanage.primarySpecialization ?? "",
    currentResidents: orphanage.currentChildrenCount ?? orphanage.currentResidents ?? "",
    minimumAge,
    maximumAge,
    residentAgeRange: orphanage.residentAgeRange || ageRange,
    publicVisibility: orphanage.publicVisibility ?? true,
    licenseAgency: orphanage.licenseAgency ?? "",
    licenseIssueDate: orphanage.licenseIssueDate ?? "",
    licenseRenewalDate: orphanage.licenseRenewalDate ?? "",
    taxId: orphanage.taxId ?? "",
    registeredLegalEntityName: orphanage.registeredLegalEntityName ?? "",
    volunteerProgramUrl: orphanage.volunteerProgramUrl ?? "",
    volunteerProgramEnabled: Boolean(orphanage.volunteerProgramEnabled),
    teamMembers: teamMembers.map((member) => ({
      id:
        member.id ??
        member.staffId ??
        member.staffMemberId ??
        member.orphanageStaffId ??
        null,
      isPersisted: true,
      name:
        member.name ||
        [member.firstName, member.lastName].filter(Boolean).join(" "),
      role: member.role || member.designation || "",
      credentials: member.credentials || member.qualification || "",
      compliance: member.compliance || "",
      isLeadership: Boolean(member.isLeadership),
      isActive: member.isActive ?? true,
    })),
  };
}

function getApiRecordId(record) {
  return (
    record?.id ??
    record?.facilityId ??
    record?.staffId ??
    record?.staffMemberId ??
    record?.orphanageStaffId ??
    null
  );
}

function hasApiRecordData(record, fields) {
  if (!record || typeof record !== "object") return false;
  if (getApiRecordId(record)) return true;

  return fields.some((field) => {
    const value = record[field];
    if (typeof value === "string") return value.trim().length > 0;
    if (typeof value === "number") return Number.isFinite(value);
    return value === true;
  });
}

function hasFacilityRecordData(facility) {
  return hasApiRecordData(facility, ["name", "description", "photoUrl"]);
}

function hasStaffRecordData(member) {
  return hasApiRecordData(member, [
    "name",
    "firstName",
    "lastName",
    "role",
    "designation",
    "credentials",
    "qualification",
    "compliance",
  ]);
}

function Icon({ children, className = "" }) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {children}
    </span>
  );
}

function SectionTitle({ icon, title, description, badge }) {
  return (
    <div className="op-section-title">
      <span className="op-section-icon"><Icon>{icon}</Icon></span>
      <div className="op-section-title-copy">
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {badge && <span className="op-badge">{badge}</span>}
    </div>
  );
}

function Field({
  label,
  name,
  id = name,
  value,
  onChange,
  type = "text",
  placeholder = "",
  required = false,
  wide = false,
  rows = 3,
  readOnly = false,
}) {
  const fieldId = `orphanage-profile-${id}`;
  return (
    <label className={`op-field${wide ? " op-field--wide" : ""}`} htmlFor={fieldId}>
      <span>{label}{required && <b aria-hidden="true"> *</b>}</span>
      {type === "textarea" ? (
        <textarea
          id={fieldId}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          readOnly={readOnly}
          rows={rows}
        />
      ) : (
        <input
          id={fieldId}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          readOnly={readOnly}
          min={type === "number" ? 0 : undefined}
          max={name === "foundedYear" ? new Date().getFullYear() : undefined}
        />
      )}
    </label>
  );
}

function ImageDropzone({
  field,
  title,
  imageUrl,
  previewUrl,
  fileName,
  dropLabel = "Drag & drop an image",
  helperText = "or browse files · JPG, PNG, WebP · up to 15 MB",
  onFileChange,
  onRemove,
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const preview = previewUrl || imageUrl;
  const addFile = (fileList) => {
    if (fileList?.length) onFileChange(field, fileList[0]);
  };

  return (
    <div
      className={`op-image-dropzone${isDragging ? " is-dragging" : ""}${preview ? " has-image" : ""}`}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        addFile(event.dataTransfer.files);
      }}
    >
      <input
        ref={fileInputRef}
        className="op-file-input"
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        aria-label={`Upload ${title}`}
        onChange={(event) => {
          addFile(event.target.files);
          event.target.value = "";
        }}
      />
      {preview ? (
        <div className="op-image-selected">
          <img src={preview} alt={title} />
          <span>{fileName || "Image selected"}</span>
        </div>
      ) : (
        <button
          type="button"
          className="op-image-empty"
          onClick={() => fileInputRef.current?.click()}
        >
          <Icon>add_photo_alternate</Icon>
          <strong>{dropLabel}</strong>
          <span>{helperText}</span>
        </button>
      )}
      <div className="op-image-actions">
        <button
          type="button"
          className="op-upload-button"
          onClick={() => fileInputRef.current?.click()}
        >
          <Icon>upload</Icon>
          {preview ? "Change photo" : "Browse files"}
        </button>
        {preview && (
          <button type="button" className="op-remove-photo" onClick={onRemove}>
            Remove
          </button>
        )}
      </div>
    </div>
  );
}

function StatusItem({ icon, label, value, complete }) {
  return (
    <div className="op-status-item">
      <span className={`op-status-icon${complete ? " is-complete" : ""}`}>
        <Icon>{icon}</Icon>
      </span>
      <span className="op-status-copy">
        <strong>{label}</strong>
        <small>{value}</small>
      </span>
      <span className={`op-status-pill${complete ? " is-complete" : ""}`}>
        {complete ? "On file" : "Add details"}
      </span>
    </div>
  );
}

function MediaCard({
  title,
  description,
  imageUrl,
  previewUrl,
  onFileChange,
  onRemove,
  fileName,
  fileField,
  variant = "banner",
}) {
  return (
    <div className={`op-media-card op-media-card--${variant}`}>
      <ImageDropzone
        field={fileField}
        title={title}
        imageUrl={imageUrl}
        previewUrl={previewUrl}
        fileName={fileName}
        dropLabel={variant === "banner" ? "Upload public profile photo" : "Upload a photo"}
        onFileChange={onFileChange}
        onRemove={onRemove}
      />
      <div className="op-media-card-copy">
        <strong>{title}</strong>
        <p>{description}</p>
      </div>
    </div>
  );
}

function SealUploadCard({
  imageUrl,
  previewUrl,
  fileName,
  onFileChange,
  onRemove,
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const preview = previewUrl || imageUrl;
  const addFile = (fileList) => {
    if (fileList?.length) onFileChange("sealPhoto", fileList[0]);
  };

  return (
    <div
      className={`op-seal-card${isDragging ? " is-dragging" : ""}`}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        addFile(event.dataTransfer.files);
      }}
    >
      <input
        ref={fileInputRef}
        className="op-file-input"
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        aria-label="Upload sanctuary seal"
        onChange={(event) => {
          addFile(event.target.files);
          event.target.value = "";
        }}
      />
      <div className="op-seal-thumbnail">
        {preview ? (
          <img src={preview} alt="Sanctuary seal preview" />
        ) : (
          <Icon>verified_user</Icon>
        )}
      </div>
      <div className="op-seal-copy">
        <strong>Sanctuary Seal &amp; Profile Avatar</strong>
        <p>Square logo image shown with your public profile.</p>
        {fileName && <small>{fileName}</small>}
      </div>
      <div className="op-seal-actions">
        <button
          type="button"
          className="op-button op-button--light op-button--small"
          onClick={() => fileInputRef.current?.click()}
        >
          <Icon>upload</Icon>
          {preview ? "Change logo" : "Upload new logo"}
        </button>
        {preview && (
          <button type="button" className="op-remove-photo" onClick={onRemove}>
            Remove
          </button>
        )}
      </div>
    </div>
  );
}

export default function OrphanageProfile() {
  const { userId, accessToken } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(PROFILE_DEFAULTS);
  const [savedProfile, setSavedProfile] = useState(PROFILE_DEFAULTS);
  const [profileExists, setProfileExists] = useState(false);
  const [facilityRecords, setFacilityRecords] = useState([]);
  const [imageFiles, setImageFiles] = useState(EMPTY_IMAGE_FILES);
  const [imagePreviews, setImagePreviews] = useState({});
  const [imageDeletes, setImageDeletes] = useState({});
  const previewUrls = useRef({});
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [loadedForId, setLoadedForId] = useState(null);
  const [loadedProfileId, setLoadedProfileId] = useState(null);
  const loading = Boolean(userId && loadedForId !== userId);
  const profileAvailable = Boolean(userId && loadedProfileId === userId);
  const hasChanges =
    JSON.stringify(profile) !== JSON.stringify(savedProfile) ||
    Object.values(imageFiles).some(Boolean) ||
    Object.values(imageDeletes).some(Boolean);
  const publicProfileUrl = `${window.location.origin}/sanctuary-profile/${encodeURIComponent(userId || "")}`;

  useEffect(() => {
    if (!userId) return undefined;

    let isCurrent = true;
    Promise.all([
      getOrphanageProfile(userId, accessToken),
      getFacilitiesByRegistrationId(userId, accessToken),
      getStaffByRegistrationId(userId, accessToken),
    ])
      .then(([orphanage, facilityResponse, staffResponse]) => {
        if (isCurrent) {
          const facilities = facilityResponse.filter(hasFacilityRecordData);
          const staff = staffResponse.filter(hasStaffRecordData);
          const values = getProfileValues(orphanage || {}, facilities, staff);
          Object.values(previewUrls.current).forEach(URL.revokeObjectURL);
          previewUrls.current = {};
          setImageFiles(EMPTY_IMAGE_FILES);
          setImagePreviews({});
          setImageDeletes({});
          setProfileExists(hasOrphanageProfileData(orphanage));
          setFacilityRecords(facilities);
          setProfile(values);
          setSavedProfile(values);
          setErrorMessage("");
          setLoadedForId(userId);
          setLoadedProfileId(userId);
        }
      })
      .catch((error) => {
        if (isCurrent) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Could not load your profile, facilities, and care team."
          );
          setLoadedForId(userId);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [userId, accessToken]);

  useEffect(() => () => {
    Object.values(previewUrls.current).forEach(URL.revokeObjectURL);
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
    setStatusMessage("");
  };

  const handleImageFileChange = (field, file) => {
    setErrorMessage("");
    if (!file) return;

    const supportedType = ["image/jpeg", "image/png", "image/webp"].includes(file.type);
    if (
      !/\.(jpe?g|png|webp)$/i.test(file.name) ||
      (file.type && !supportedType)
    ) {
      setErrorMessage("Choose a JPG, PNG, or WebP image.");
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setErrorMessage("Each image must be 15 MB or smaller.");
      return;
    }

    if (previewUrls.current[field]) {
      URL.revokeObjectURL(previewUrls.current[field]);
    }
    const previewUrl = URL.createObjectURL(file);
    previewUrls.current[field] = previewUrl;
    setImagePreviews((current) => ({ ...current, [field]: previewUrl }));
    setImageFiles((current) => ({ ...current, [field]: file }));
    setImageDeletes((current) => ({ ...current, [field]: false }));
    setStatusMessage("Photo selected. Save & Publish Updates to upload it.");
  };

  const handleRemoveImage = (field, profileField) => {
    const shouldDelete = Boolean(profile[profileField]);
    if (previewUrls.current[field]) {
      URL.revokeObjectURL(previewUrls.current[field]);
      delete previewUrls.current[field];
    }
    setImagePreviews((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
    setImageFiles((current) => ({ ...current, [field]: null }));
    setImageDeletes((current) => ({ ...current, [field]: shouldDelete }));
    setProfile((current) => ({ ...current, [profileField]: "" }));
    setStatusMessage("");
  };

  const clearImageFiles = () => {
    Object.values(previewUrls.current).forEach(URL.revokeObjectURL);
    previewUrls.current = {};
    setImageFiles(EMPTY_IMAGE_FILES);
    setImagePreviews({});
    setImageDeletes({});
  };

  const handleTeamChange = (index, field, value) => {
    setProfile((current) => ({
      ...current,
      teamMembers: current.teamMembers.map((member, memberIndex) =>
        memberIndex === index ? { ...member, [field]: value } : member
      ),
    }));
    setStatusMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    setStatusMessage("");

    if (!userId || !accessToken) {
      setErrorMessage("Your session has expired. Please sign in again before saving.");
      return;
    }

    const toNumberOrNull = (value) =>
      value === "" || value === null || value === undefined
        ? null
        : Number(value);
    const payload = {
      registrationId: userId,
      displayName: profile.officialLegalName.trim(),
      shortDescription: profile.publicPitch || null,
      aboutUs: profile.publicStory || null,
      mission: profile.mission || null,
      vision: profile.vision || null,
      publicEmail: profile.officialWorkEmail || null,
      publicPhone: profile.directPhoneNumber || null,
      websiteUrl: profile.websiteUrl || null,
      totalCapacity: toNumberOrNull(profile.licensedChildCapacity),
      currentChildrenCount: toNumberOrNull(profile.currentResidents),
      minimumAge: toNumberOrNull(profile.minimumAge),
      maximumAge: toNumberOrNull(profile.maximumAge),
      primarySpecialization: profile.primarySpecialization || null,
      publicVisibility: Boolean(profile.publicVisibility),
      profilePhotoUrl: imageDeletes.profilePhoto
        ? null
        : profile.publicProfileImageUrl || null,
      logoUrl: imageDeletes.sealPhoto
        ? null
        : profile.publicSealImageUrl || null,
      foundedYear: toNumberOrNull(profile.foundedYear),
      campusAcreage: toNumberOrNull(profile.campusAcreage),
      campusSetting: profile.campusSetting || null,
      residentAgeRange: profile.residentAgeRange || null,
      directorPhotoUrl: imageDeletes.directorPhoto
        ? null
        : profile.directorPhotoUrl || null,
      directorQuote: profile.directorQuote || null,
      directorTitle: profile.directorTitle || null,
      directorCredentials: profile.directorCredentials || null,
      licenseAgency: profile.licenseAgency || null,
      licenseIssueDate: profile.licenseIssueDate || null,
      licenseRenewalDate: profile.licenseRenewalDate || null,
      taxId: profile.taxId || null,
      registeredLegalEntityName: profile.registeredLegalEntityName || null,
      volunteerProgramEnabled: Boolean(profile.volunteerProgramEnabled),
      volunteerProgramUrl: profile.volunteerProgramUrl || null,
    };

    if (
      !Number.isFinite(payload.totalCapacity) ||
      payload.totalCapacity < 1
    ) {
      setErrorMessage("Enter a licensed capacity of at least one child.");
      return;
    }

    if (
      payload.foundedYear !== null &&
      (!Number.isInteger(payload.foundedYear) ||
        payload.foundedYear < 1800 ||
        payload.foundedYear > new Date().getFullYear())
    ) {
      setErrorMessage("Enter a valid year founded.");
      return;
    }

    if (
      payload.currentChildrenCount !== null &&
      (!Number.isInteger(payload.currentChildrenCount) ||
        payload.currentChildrenCount < 0 ||
        payload.currentChildrenCount > payload.totalCapacity)
    ) {
      setErrorMessage("Current residents must be between zero and licensed capacity.");
      return;
    }

    if (
      [payload.minimumAge, payload.maximumAge].some(
        (age) => age !== null && (!Number.isInteger(age) || age < 0)
      ) ||
      (payload.minimumAge !== null &&
        payload.maximumAge !== null &&
        payload.minimumAge > payload.maximumAge)
    ) {
      setErrorMessage("Enter a valid minimum and maximum age range.");
      return;
    }

    for (let index = 0; index < FACILITY_SPACE_LIMIT; index += 1) {
      const number = index + 1;
      const hasFacility =
        facilityRecords[index] ||
        imageFiles[`space${number}Photo`] ||
        profile[`space${number}Title`]?.trim() ||
        profile[`space${number}Description`]?.trim();
      if (hasFacility && !profile[`space${number}Title`]?.trim()) {
        setErrorMessage(`Enter a name for facility space ${number}.`);
        return;
      }
    }

    const incompleteTeamMember = profile.teamMembers.find((member) => {
      const hasDetails = ["role", "credentials", "compliance"].some(
        (field) => member[field]?.trim()
      );
      return hasDetails && !member.name?.trim();
    });
    if (incompleteTeamMember) {
      setErrorMessage("Enter a name for each team member before saving.");
      return;
    }

    setSaving(true);
    let workingProfile = { ...profile };
    let workingFacilities = [...facilityRecords];
    let workingTeam = [...profile.teamMembers];
    let profileSaved = false;
    try {
      await saveOrphanageProfile(userId, payload, accessToken, profileExists);
      profileSaved = true;
      setProfileExists(true);

      const profileImageAssets = [
        ["profilePhoto", "profile-photo", "publicProfileImageUrl", true],
        ["sealPhoto", "logo", "publicSealImageUrl", true],
        ["directorPhoto", "director-photo", "directorPhotoUrl", false],
      ];
      for (const [fileKey, asset, profileField, supportsDelete] of profileImageAssets) {
        if (imageFiles[fileKey]) {
          workingProfile[profileField] = await uploadOrphanageProfilePhoto(
            userId,
            asset,
            imageFiles[fileKey],
            accessToken
          );
          setProfile({ ...workingProfile });
        } else if (imageDeletes[fileKey] && supportsDelete) {
          await deleteOrphanageProfilePhoto(userId, asset, accessToken);
        }
      }

      for (let index = 0; index < FACILITY_SPACE_LIMIT; index += 1) {
        const number = index + 1;
        const existing = workingFacilities[index];
        const fileKey = `space${number}Photo`;
        const name = profile[`space${number}Title`]?.trim() || "";
        const description = profile[`space${number}Description`]?.trim() || "";
        const file = imageFiles[fileKey];
        const facilityRequest = {
          name,
          description: description || null,
          isPublished: Boolean(profile.publicVisibility),
        };
        if (!existing && !name && !description && !file) continue;

        let savedFacility;
        if (existing) {
          const existingId = getApiRecordId(existing);
          if (!existingId) {
            throw new Error("A saved facility is missing its server ID.");
          }
          savedFacility = await updateFacility(
            userId,
            existingId,
            facilityRequest,
            accessToken
          );
          savedFacility = { ...existing, ...savedFacility };
          if (file) {
            savedFacility = {
              ...savedFacility,
              ...(await uploadFacilityPhoto(
                userId,
                existingId,
                file,
                accessToken
              )),
            };
          } else if (imageDeletes[fileKey]) {
            await deleteFacilityPhoto(
              userId,
              existingId,
              accessToken
            );
            savedFacility.photoUrl = null;
          }
        } else if (file) {
          const createdFacility = await createFacilityWithPhoto(
            userId,
            facilityRequest,
            file,
            accessToken
          );
          const createdId = getApiRecordId(createdFacility);
          if (!createdId) {
            throw new Error("The server did not return an ID for a saved facility.");
          }
          workingFacilities[index] = {
            ...createdFacility,
            id: createdId,
            name: createdFacility.name || name,
            description: createdFacility.description ?? description,
          };
          setFacilityRecords([...workingFacilities]);
          savedFacility = {
            ...createdFacility,
            ...(await updateFacility(
              userId,
              createdId,
              facilityRequest,
              accessToken
            )),
          };
        } else {
          savedFacility = await createFacility(
            userId,
            facilityRequest,
            accessToken
          );
        }

        const facilityId = getApiRecordId(savedFacility);
        if (!facilityId) {
          throw new Error("The server did not return an ID for a saved facility.");
        }
        workingFacilities[index] = {
          ...existing,
          ...savedFacility,
          id: facilityId,
          name: savedFacility.name || name,
          description: savedFacility.description ?? description,
        };
        workingProfile[`space${number}ImageUrl`] =
          workingFacilities[index].photoUrl || "";
        setFacilityRecords([...workingFacilities]);
        setProfile({ ...workingProfile });
      }

      const leaderIndex = workingTeam.findIndex((member) => member.isLeadership);
      if (profile.directorFullName?.trim()) {
        const leader = {
          ...(leaderIndex >= 0 ? workingTeam[leaderIndex] : {}),
          name: profile.directorFullName.trim(),
          role: profile.directorTitle || "Executive Director",
          credentials: profile.directorCredentials || "",
          isLeadership: true,
          isActive: true,
        };
        if (leaderIndex >= 0) {
          workingTeam[leaderIndex] = leader;
        } else {
          workingTeam.push(leader);
        }
      }

      for (let index = 0; index < workingTeam.length; index += 1) {
        const member = workingTeam[index];
        const name = member.name?.trim() || "";
        const role = member.role?.trim() || "";
        const credentials = member.credentials?.trim() || "";
        const compliance = member.compliance?.trim() || "";
        if (!name && !role && !credentials && !compliance) continue;

        const staffRequest = {
          name,
          role,
          credentials,
          compliance,
          isLeadership: Boolean(member.isLeadership),
          isActive: member.isActive ?? true,
        };
        if (member.isPersisted && !member.id) {
          throw new Error("A saved team member is missing its server ID.");
        }
        const savedMember = member.isPersisted
          ? await updateStaffMember(member.id, staffRequest, accessToken)
          : await addStaffMember(userId, staffRequest, accessToken);
        const staffId = getApiRecordId(savedMember) ?? member.id;
        if (!staffId) {
          throw new Error("The server did not return an ID for a saved team member.");
        }
        workingTeam[index] = {
          ...member,
          ...savedMember,
          id: staffId,
          isPersisted: true,
          name: savedMember.name || name,
          role: savedMember.role || savedMember.designation || role,
          credentials: savedMember.credentials || savedMember.qualification || credentials,
          compliance: savedMember.compliance || compliance,
        };
        workingProfile = { ...workingProfile, teamMembers: [...workingTeam] };
        setProfile({ ...workingProfile });
      }

      workingProfile.teamMembers = workingTeam;
      setProfile(workingProfile);
      setSavedProfile(workingProfile);
      clearImageFiles();
      setStatusMessage("Your profile, facility photos, and care team have been saved.");
    } catch (error) {
      workingProfile.teamMembers = workingTeam;
      setProfile(workingProfile);
      setFacilityRecords(workingFacilities);
      setErrorMessage([
        error instanceof Error ? error.message : "Could not save your profile.",
        ...(profileSaved
          ? ["Some changes may already be saved. Retry to finish the remaining updates."]
          : []),
      ].join(" "));
    } finally {
      setSaving(false);
    }
  };

  const discardChanges = async () => {
    if (!userId || !accessToken) return;
    setSaving(true);
    setErrorMessage("");
    setStatusMessage("");
    try {
      const [orphanage, facilityResponse, staffResponse] = await Promise.all([
        getOrphanageProfile(userId, accessToken),
        getFacilitiesByRegistrationId(userId, accessToken),
        getStaffByRegistrationId(userId, accessToken),
      ]);
      const facilities = facilityResponse.filter(hasFacilityRecordData);
      const staff = staffResponse.filter(hasStaffRecordData);
      const values = getProfileValues(orphanage || {}, facilities, staff);
      setProfileExists(hasOrphanageProfileData(orphanage));
      setFacilityRecords(facilities);
      setProfile(values);
      setSavedProfile(values);
      clearImageFiles();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? `Could not reload the saved profile: ${error.message}`
          : "Could not reload the saved profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const addTeamMember = () => {
    setProfile((current) => ({
      ...current,
      teamMembers: [
        ...current.teamMembers,
        { name: "", role: "", credentials: "", compliance: "" },
      ],
    }));
  };

  const displayedError = userId
    ? errorMessage
    : "Your session does not include an orphanage account. Please sign in again.";
  const uploadedSpaceNumbers = Array.from(
    { length: FACILITY_SPACE_LIMIT },
    (_, index) => index + 1
  ).filter((number) =>
    Boolean(
      imagePreviews[`space${number}Photo`] ||
      profile[`space${number}ImageUrl`]
    )
  );
  const configuredSpaceNumbers = Array.from(
    { length: FACILITY_SPACE_LIMIT },
    (_, index) => index + 1
  ).filter((number, index) =>
    Boolean(
      facilityRecords[index] ||
      uploadedSpaceNumbers.includes(number) ||
      profile[`space${number}Title`] ||
      profile[`space${number}Description`]
    )
  );
  const nextEmptySpace = Array.from(
    { length: FACILITY_SPACE_LIMIT },
    (_, index) => index + 1
  ).find((number) => !configuredSpaceNumbers.includes(number));
  const visibleSpaceNumbers = [
    ...configuredSpaceNumbers,
    ...(nextEmptySpace ? [nextEmptySpace] : []),
  ].sort((first, second) => first - second);

  return (
    <div className="orphanage-profile-page">
      <Navbar activeLink="portal" />
      <aside className="op-portal-sidebar">
        <div>
          <p className="op-portal-sidebar-title">Orphanage Management</p>
          <nav aria-label="Orphanage management">
            <button type="button" onClick={() => navigate("/orphanagePortal")}>
              <Icon>dashboard</Icon>Overview Dashboard
            </button>
            <button type="button" onClick={() => navigate("/impact")}>
              <Icon>campaign</Icon>Impact Updates
            </button>
            <button type="button" className="is-active" aria-current="page">
              <Icon>manage_accounts</Icon>Sanctuary Profile
            </button>
            <button
              type="button"
              onClick={() => document.getElementById("licensing-compliance")?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              })}
            >
              <Icon>verified_user</Icon>Audit &amp; Compliance
            </button>
            <button type="button" onClick={() => navigate("/orphanagePortal/messages")}>
              <Icon>mail</Icon>Donor Messages
            </button>
          </nav>
        </div>
        <div className="op-portal-partner-card">
          <strong><Icon>verified_user</Icon>Verified Partner</strong>
          <p>ID: {profile.registrationNumber || userId || "ORPH-2024-8841"}<br />Active Credential</p>
          <span aria-label="Credential active" />
        </div>
      </aside>
      <main className="op-main">
        <div className="op-breadcrumb">
          <Link to="/orphanagePortal">Orphanage Portal</Link>
          <Icon>chevron_right</Icon>
          <span>Sanctuary Settings &amp; Public Profile</span>
          <span className="op-live-badge"><i /> Verified Level 1 Partner · Live on KindNest Directory</span>
          <span className="op-sync-badge"><i /> Sync OK</span>
        </div>

        <header className="op-page-heading">
          <div>
            <h1>Sanctuary Profile &amp; Operational Details</h1>
            <p>Manage your institution’s public presentation, licensing documentation, caregiver staff ratios, facility media, and direct donor communications.</p>
          </div>
          <div className="op-heading-actions">
            <Link to={`/sanctuary-profile/${encodeURIComponent(userId || "")}`} className="op-button op-button--light">
              <Icon>visibility</Icon> Preview Public Profile
            </Link>
            <button type="submit" form="orphanage-profile-form" className="op-button op-button--primary" disabled={saving || !profileAvailable}>
              <Icon>{saving ? "hourglass_top" : Object.values(imageFiles).some(Boolean) ? "upload" : "save"}</Icon>
              {saving ? "Uploading…" : Object.values(imageFiles).some(Boolean) ? "Upload & Save Changes" : "Save Changes"}
            </button>
          </div>
        </header>

        <nav className="op-section-nav" aria-label="Profile sections">
          {NAV_SECTIONS.map(([id, label, icon]) => (
            <a key={id} href={`#${id}`}><Icon>{icon}</Icon>{label}</a>
          ))}
        </nav>

        {loading ? (
          <div className="op-alert" role="status">Loading your orphanage profile…</div>
        ) : !profileAvailable ? (
          <div className="op-alert" role="alert">{displayedError || "Your profile is unavailable. Please try again later."}</div>
        ) : (
          <form id="orphanage-profile-form" className="op-form" onSubmit={handleSubmit}>
            {errorMessage && <div className="op-alert" role="alert">{errorMessage}</div>}
            {statusMessage && <div className="op-success" role="status">{statusMessage}</div>}
            {!profileExists && (
              <div className="op-alert" role="status">
                No saved profile details were found. Complete the form and save to create your profile.
              </div>
            )}

            <div className="op-layout">
              <div className="op-main-column">
                <section className="op-panel" id="basic-information">
                  <SectionTitle
                    icon="edit_note"
                    title="Basic Information & Public Story"
                    description="Core identity, legal registration, and the story your community sees."
                    badge="Verified Core"
                  />
                  <div className="op-fields op-fields--three">
                    <Field label="Sanctuary Name" name="officialLegalName" value={profile.officialLegalName} onChange={handleChange} required />
                    <Field label="Founded Year" name="foundedYear" type="number" value={profile.foundedYear} onChange={handleChange} />
                    <Field label="Campus Acreage" name="campusAcreage" type="number" value={profile.campusAcreage} onChange={handleChange} placeholder="e.g. 6" />
                    <Field label="Campus Setting" name="campusSetting" value={profile.campusSetting} onChange={handleChange} placeholder="e.g. rural, urban, campus" />
                    <Field label="Primary Specialization" name="primarySpecialization" value={profile.primarySpecialization} onChange={handleChange} placeholder="e.g. trauma-informed care" />
                    <Field label="Registration / License Number" name="registrationNumber" value={profile.registrationNumber} onChange={handleChange} readOnly />
                    <Field label="Licensed Child Capacity" name="licensedChildCapacity" type="number" value={profile.licensedChildCapacity} onChange={handleChange} required />
                    <Field label="Public Profile Tag / Short Elevator Pitch" name="publicPitch" value={profile.publicPitch} onChange={handleChange} placeholder="A short introduction for donors" wide />
                    <Field label="About Us" name="publicStory" type="textarea" value={profile.publicStory} onChange={handleChange} placeholder="Describe your care approach and community story." rows={4} wide />
                    <Field label="Mission" name="mission" type="textarea" value={profile.mission} onChange={handleChange} rows={3} wide />
                    <Field label="Vision" name="vision" type="textarea" value={profile.vision} onChange={handleChange} rows={3} wide />
                  </div>

                  <div className="op-subpanel">
                    <h3><Icon>diversity_3</Icon> Residential Capacity &amp; Demographics</h3>
                    <div className="op-fields op-fields--three">
                      <Field label="Current Residents" name="currentResidents" type="number" value={profile.currentResidents} onChange={handleChange} placeholder="Number of children" />
                      <Field label="Licensed Beds" name="licensedChildCapacity" id="licensedBeds" type="number" value={profile.licensedChildCapacity} onChange={handleChange} />
                      <Field label="Minimum Age Served" name="minimumAge" type="number" value={profile.minimumAge} onChange={handleChange} />
                      <Field label="Maximum Age Served" name="maximumAge" type="number" value={profile.maximumAge} onChange={handleChange} />
                      <Field label="Age Range Display" name="residentAgeRange" value={profile.residentAgeRange} onChange={handleChange} placeholder="e.g. 2–17 years" />
                    </div>
                  </div>

                  <div className="op-subpanel">
                    <h3><Icon>format_quote</Icon> Executive Director Quote &amp; Public Leadership Card</h3>
                    <MediaCard
                      title="Executive Director Photo"
                      description="Upload a portrait to show beside the public leadership card."
                      imageUrl={profile.directorPhotoUrl}
                      previewUrl={imagePreviews.directorPhoto}
                      onFileChange={handleImageFileChange}
                      onRemove={() => handleRemoveImage("directorPhoto", "directorPhotoUrl")}
                      fileField="directorPhoto"
                      fileName={imageFiles.directorPhoto?.name}
                      variant="director"
                    />
                    <div className="op-fields op-fields--two">
                      <Field label="Director Quote Text" name="directorQuote" type="textarea" value={profile.directorQuote} onChange={handleChange} placeholder="A public message from your leadership team." rows={3} wide />
                      <Field label="Leader Name" name="directorFullName" id="publicDirectorName" value={profile.directorFullName} onChange={handleChange} />
                      <Field label="Official Role & Title" name="directorTitle" id="publicDirectorTitle" value={profile.directorTitle} onChange={handleChange} placeholder="Executive Director" />
                      <Field label="Licensed Clinical Designation" name="directorCredentials" value={profile.directorCredentials} onChange={handleChange} placeholder="Optional" />
                      <Field label="Official Email" name="officialWorkEmail" type="email" value={profile.officialWorkEmail} onChange={handleChange} required />
                      <Field label="Direct Phone" name="directPhoneNumber" type="tel" value={profile.directPhoneNumber} onChange={handleChange} required />
                      <Field label="Website URL" name="websiteUrl" type="url" value={profile.websiteUrl} onChange={handleChange} placeholder="https://…" />
                    </div>
                  </div>
                </section>

                <section className="op-panel" id="media-spaces">
                  <SectionTitle
                    icon="photo_library"
                    title="Visual Media & Campus Spaces"
                    description="Add images and descriptions that help donors understand your sanctuary."
                  />
                  <MediaCard
                    title="Public Profile Hero Banner"
                    description="Recommended wide landscape image for your public sanctuary profile."
                    imageUrl={profile.publicProfileImageUrl}
                    previewUrl={imagePreviews.profilePhoto}
                    onFileChange={handleImageFileChange}
                    onRemove={() => handleRemoveImage("profilePhoto", "publicProfileImageUrl")}
                    fileField="profilePhoto"
                    fileName={imageFiles.profilePhoto?.name}
                    variant="banner"
                  />
                  <SealUploadCard
                    imageUrl={profile.publicSealImageUrl}
                    previewUrl={imagePreviews.sealPhoto}
                    fileName={imageFiles.sealPhoto?.name}
                    onFileChange={handleImageFileChange}
                    onRemove={() => handleRemoveImage("sealPhoto", "publicSealImageUrl")}
                  />
                  <div className="op-spaces-heading">
                    <h3>Living Spaces &amp; Facility Photos</h3>
                    <span>
                      {uploadedSpaceNumbers.length} / {FACILITY_SPACE_LIMIT} photos · Recommended 1200 × 800
                    </span>
                  </div>
                  <div className="op-space-grid">
                    {visibleSpaceNumbers.map((number) => {
                      const imagePreview =
                        imagePreviews[`space${number}Photo`] ||
                        profile[`space${number}ImageUrl`];
                      const hasFacilityContent = Boolean(
                        facilityRecords[number - 1] ||
                        imagePreview ||
                        profile[`space${number}Title`] ||
                        profile[`space${number}Description`]
                      );
                      return (
                      <article className="op-space-card" key={number}>
                        <ImageDropzone
                          field={`space${number}Photo`}
                          title={`${profile[`space${number}Title`] || "Facility"} photo`}
                          imageUrl={profile[`space${number}ImageUrl`]}
                          previewUrl={imagePreviews[`space${number}Photo`]}
                          fileName={imageFiles[`space${number}Photo`]?.name}
                          dropLabel="Upload Facility Photo"
                          helperText="Drag & drop here, or browse from your computer"
                          onFileChange={handleImageFileChange}
                          onRemove={() => handleRemoveImage(
                            `space${number}Photo`,
                            `space${number}ImageUrl`
                          )}
                        />
                        {hasFacilityContent && (
                          <div className="op-space-fields">
                            <Field label="Space name" name={`space${number}Title`} value={profile[`space${number}Title`]} onChange={handleChange} placeholder="e.g. Reading room" />
                            <Field label="Description" name={`space${number}Description`} value={profile[`space${number}Description`]} onChange={handleChange} placeholder="Describe the space" />
                          </div>
                        )}
                      </article>
                      );
                    })}
                  </div>
                  {uploadedSpaceNumbers.length === FACILITY_SPACE_LIMIT && (
                    <p className="op-spaces-limit">You’ve added the maximum of {FACILITY_SPACE_LIMIT} facility photos.</p>
                  )}
                </section>

                <section className="op-panel" id="licensing-compliance">
                  <SectionTitle
                    icon="verified_user"
                    title="State Child Care Licensing & Compliance"
                    description="Keep official licensing details current for donor and regulatory review."
                    badge="Compliance details"
                  />
                  <div className="op-compliance-notice">
                    <Icon>info</Icon>
                    <p>License number is read-only here because it is not included in the current profile request DTO. Changes to the supported license details may require review.</p>
                  </div>
                  <div className="op-fields op-fields--two">
                    <Field label="State License Number" name="registrationNumber" id="complianceRegistrationNumber" value={profile.registrationNumber} onChange={handleChange} readOnly />
                    <Field label="Regulatory Licensing Agency" name="licenseAgency" value={profile.licenseAgency} onChange={handleChange} placeholder="State / local agency" />
                    <Field label="License Issue / Renewal Date" name="licenseIssueDate" type="date" value={profile.licenseIssueDate} onChange={handleChange} />
                    <Field label="License Expiry / Renewal Date" name="licenseRenewalDate" type="date" value={profile.licenseRenewalDate} onChange={handleChange} />
                    <Field label="Tax ID / EIN" name="taxId" value={profile.taxId} onChange={handleChange} placeholder="Only enter the ID intended for public display" />
                    <Field label="Registered Legal Entity Name" name="registeredLegalEntityName" value={profile.registeredLegalEntityName} onChange={handleChange} />
                  </div>
                  {/* <div className="op-subpanel">
                    <h3><Icon>account_balance</Icon> Financial Audit &amp; Stewardship Rating</h3>
                    <div className="op-fields op-fields--three">
                      <Field label="Audit Grade" name="auditGrade" value={profile.auditGrade} onChange={handleChange} placeholder="e.g. A / Clean" />
                      <Field label="Auditor / Audit Firm" name="auditFirm" value={profile.auditFirm} onChange={handleChange} />
                      <Field label="Program Spend Ratio" name="programSpendRatio" value={profile.programSpendRatio} onChange={handleChange} placeholder="e.g. 91%" />
                    </div>
                  </div> */}
                  {/* <div className="op-subpanel">
                    <h3><Icon>folder_open</Icon> Uploaded Public Disclosures &amp; Reports</h3>
                    <div className="op-fields op-fields--two">
                      <Field label="Public financial return / report URL" name="publicReturnUrl" type="url" value={profile.publicReturnUrl} onChange={handleChange} placeholder="https://…" />
                      <Field label="Inspection report URL" name="inspectionReportUrl" type="url" value={profile.inspectionReportUrl} onChange={handleChange} placeholder="https://…" />
                    </div>
                  </div> */}
                </section>

                <section className="op-panel" id="care-team">
                  <SectionTitle
                    icon="groups"
                    title="Leadership & Multidisciplinary Staff"
                    description="Showcase the people responsible for care, safety, and daily operations."
                  />
                  <div className="op-team-heading">
                    <div><strong>Care team</strong><span>Name, specialization, credentials, and compliance details</span></div>
                    <button className="op-button op-button--small op-button--light" type="button" onClick={addTeamMember}><Icon>person_add</Icon> Add Staff Member</button>
                  </div>
                  <div className="op-team-table-wrap">
                    <table className="op-team-table">
                      <thead>
                        <tr><th>Team member</th><th>Specialized role</th><th>Certifications</th><th>Compliance clearance</th></tr>
                      </thead>
                      <tbody>
                        {profile.teamMembers.length ? profile.teamMembers.map((member, index) => (
                          <tr key={`team-${index}`}>
                            {["name", "role", "credentials", "compliance"].map((field) => (
                              <td key={field}>
                                <input
                                  aria-label={`${field} for team member ${index + 1}`}
                                  value={member[field] || ""}
                                  onChange={(event) => handleTeamChange(index, field, event.target.value)}
                                  placeholder={field === "name" ? "Name" : field}
                                />
                              </td>
                            ))}
                          </tr>
                        )) : (
                          <tr><td className="op-empty-team" colSpan="4">No staff members listed yet. Add a team member to get started.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="op-panel" id="logistics-security">
                  <SectionTitle
                    icon="local_shipping"
                    title="Delivery & Secure Drop-Off Logistics"
                    description="Help verified suppliers coordinate safe, reliable deliveries."
                    badge="Private logistics"
                  />
                  <div className="op-compliance-notice">
                    <Icon>info</Icon>
                    <p>Delivery address and receiving instructions are read-only until the backend exposes fields for them.</p>
                  </div>
                  <Field label="Campus Physical Address" name="deliveryAddress" value={profile.deliveryAddress} onChange={handleChange} placeholder={profile.physicalFacilityAddress || "Street address"} wide readOnly />
                  <div className="op-fields op-fields--two">
                    <Field label="Campus Drop-Off & Receiving Instructions" name="dropoffInstructions" type="textarea" value={profile.dropoffInstructions} onChange={handleChange} placeholder="Gate, entrance, or delivery instructions" rows={3} readOnly />
                    <Field label="Receiving Hours" name="receivingHours" value={profile.receivingHours} onChange={handleChange} placeholder="e.g. Mon–Fri, 9 AM–5 PM" readOnly />
                    <Field label="Delivery Contact" name="deliveryContact" value={profile.deliveryContact} onChange={handleChange} placeholder="Name and phone" readOnly />
                  </div>
                  <div className="op-subpanel op-volunteer-panel">
                    <div className="op-volunteer-heading">
                      <div><h3><Icon>volunteer_activism</Icon> Community Volunteer Program on Public Profile</h3><p>Display your volunteer opportunities to supporters.</p></div>
                      <label className="op-toggle">
                        <input
                          type="checkbox"
                          name="volunteerProgramEnabled"
                          checked={profile.volunteerProgramEnabled}
                          onChange={(event) => {
                            setProfile((current) => ({ ...current, volunteerProgramEnabled: event.target.checked }));
                            setStatusMessage("");
                          }}
                        />
                        <span>{profile.volunteerProgramEnabled ? "Enabled" : "Disabled"}</span>
                      </label>
                    </div>
                    <div className="op-inline-url">
                      <Field label="Volunteer program URL" name="volunteerProgramUrl" type="url" value={profile.volunteerProgramUrl} onChange={handleChange} placeholder="https://…" />
                      <a href={profile.volunteerProgramUrl || "#"} target={profile.volunteerProgramUrl ? "_blank" : undefined} rel="noreferrer">Test link</a>
                    </div>
                  </div>
                  {profile.physicalFacilityAddress && (
                    <div className="op-map-placeholder">
                      <Icon>map</Icon>
                      <span>{profile.physicalFacilityAddress}</span>
                      <small>Location preview</small>
                    </div>
                  )}
                </section>
              </div>

              <aside className="op-sidebar">
                <section className="op-side-card op-audit-card">
                  <div className="op-side-card-heading"><Icon>verified_user</Icon><span>Audit Standing</span></div>
                  <h2>{profile.registrationNumber ? "Profile has core registration details" : "Complete your registration profile"}</h2>
                  <p>Keep public licensing and organization information current.</p>
                  <StatusItem icon="policy" label="State license" value={profile.registrationNumber || "License number not added"} complete={Boolean(profile.registrationNumber)} />
                  <StatusItem icon="account_balance" label="Tax / EIN details" value={profile.taxId || "Not provided"} complete={Boolean(profile.taxId)} />
                  <StatusItem icon="fact_check" label="Annual audit" value={profile.auditGrade || "Not provided"} complete={Boolean(profile.auditGrade)} />
                  <StatusItem icon="groups" label="Care team profile" value={profile.teamMembers.length ? `${profile.teamMembers.length} staff listed` : "No team members listed"} complete={Boolean(profile.teamMembers.length)} />
                  <p className="op-side-disclaimer">Status indicators show profile data only; verification is managed separately by KindNest.</p>
                  <Link to={`/sanctuary-profile/${encodeURIComponent(userId || "")}`} className="op-certificate-link"><Icon>open_in_new</Icon> View Public Profile</Link>
                </section>

                <section className="op-side-card">
                  <div className="op-side-card-heading"><Icon>public</Icon><span>Public Visibility Status</span></div>
                  <div className="op-visibility-row"><span>KindNest search indexing</span><strong>Public directory</strong></div>
                  <div className="op-visibility-row"><span>Donor login required</span><strong>No</strong></div>
                  <label className="op-toggle">
                    <input
                      type="checkbox"
                      checked={profile.publicVisibility}
                      onChange={(event) => {
                        setProfile((current) => ({
                          ...current,
                          publicVisibility: event.target.checked,
                        }));
                        setStatusMessage("");
                      }}
                    />
                    <span>{profile.publicVisibility ? "Profile visible" : "Profile hidden"}</span>
                  </label>
                  <label className="op-field op-public-url">
                    <span>Public profile URL</span>
                    <input value={publicProfileUrl} readOnly />
                  </label>
                  <Link to={`/sanctuary-profile/${encodeURIComponent(userId || "")}`} className="op-button op-button--light op-button--full"><Icon>visibility</Icon> Preview profile</Link>
                </section>

                <section className="op-side-card op-support-card">
                  <div className="op-support-avatar"><Icon>support_agent</Icon></div>
                  <div><h3>Your KindNest Officer</h3><p>Need help with your public profile or verification? Contact the KindNest support team.</p></div>
                  <a href="mailto:support@kindnest.org"><Icon>mail</Icon> Message support</a>
                </section>
              </aside>
            </div>

            <footer className="op-sticky-actions">
              <span className="op-save-state"><i className={hasChanges ? "is-dirty" : ""} />{hasChanges ? "Unsaved changes" : "All changes saved"}</span>
              <span className="op-save-note">Your changes will appear on your public profile after saving.</span>
              <div>
                <button type="button" className="op-button op-button--light" onClick={discardChanges} disabled={!hasChanges || saving}>Discard Changes</button>
                <button type="submit" className="op-button op-button--primary" disabled={saving || !hasChanges}>
                  <Icon>{saving ? "hourglass_top" : "send"}</Icon>
                  {saving ? "Uploading…" : Object.values(imageFiles).some(Boolean) ? "Upload Photos & Publish" : "Save & Publish Updates"}
                </button>
              </div>
            </footer>
          </form>
        )}
      </main>
    </div>
  );
}
