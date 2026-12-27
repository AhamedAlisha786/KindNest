import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import { useAuth } from "./ContextApi/AuthContext";
import { getNeedsByOrphanageId, getOrphanageById } from "./api";
import "./Impact.css";

const INITIAL_STORIES = [
  {
    id: "winter-bedding",
    author: "Dr. Sarah Jenkins",
    role: "Sanctuary Lead",
    initials: "SJ",
    time: "Published yesterday at 4:15 PM",
    location: "Georgetown, TX",
    need: "Winter Thermal Bedding",
    needDetail: "Winter Thermal Bedding ($3,000 Escrow Campaign · 100% Delivered)",
    title: "Winter Thermal Duvets Have Arrived! 48 Children Sleeping Warm Tonight",
    body: "The cold front that central Texas saw last night, but thanks to our incredible network of 38 benefactors, Austin Home Textiles completed delivery of hypoallergenic, heavyweight thermal duvet sets this morning. Every child took part in unboxing their chosen colors before quiet hour. The smiles and gratitude in the dorms are beyond words.",
    imageTone: "warm",
    reactions: 31,
    comments: 12,
    notified: "38 Donors Notified via Email",
    badge: "Escrow Funds Released",
  },
  {
    id: "stem-robotics",
    author: "Marcus Rodriguez",
    role: "STEM Educator",
    initials: "MR",
    time: "Published Nov 08, 2024",
    location: "Grace Children's Learning Lab",
    need: "STEM Laptops & Robotics Starter Kits",
    needDetail: "STEM Laptops & Robotics Starter Kits ($4,800 Project)",
    title: "First STEM Robotics Workshop: Grade 7 & 8 Building Solar Cars",
    body: "The robotics modules arrived on Monday and we launched our first laboratory session today. Sixteen middle school students teamed up to assemble mini solar-powered cars. Face shields and privacy filters are activated in adherence to KindNest Child Protection rules.",
    imageTone: "teal",
    reactions: 48,
    comments: 9,
    notified: "41 Donors Notified",
    badge: "Milestone Completed",
  },
  {
    id: "infant-formula",
    author: "Nurse Lucinda Chen, RN",
    role: "Infant Nursery Supervisor",
    initials: "NL",
    time: "Published Nov 02, 2024",
    location: "Verified Receipt Escrow Match",
    need: "Organic Infant Formula Stock",
    needDetail: "Organic Infant Formula Stock Replenished for Nursery Ward",
    title: "Organic Infant Formula Stock Replenished for Nursery Ward",
    body: "Our 3-month reserve of hypoallergenic certified organic infant formula has been received and safely stocked in our temperature-controlled pediatric pantry. Escrow audit verification completed with wholesale supplier MedPharma Distribution.",
    imageTone: "green",
    reactions: 27,
    comments: 6,
    notified: "24 Donors Notified",
    badge: "Direct Supplier Settlement",
  },
];

const RECENT_WISHES = [
  {
    initials: "EH",
    name: "Eleanor Hughes",
    time: "2h ago",
    text: "Seeing the photo of the children with the warm blankets warmed my heart too. Stay warm, sweet ones!",
    reply: "Re: Winter Thermal Bedding",
  },
  {
    initials: "DT",
    name: "David & Tara Meyer",
    time: "5h ago",
    text: "Thrilled to see the solar cars in action! We just set up a monthly recurring gift for the STEM lab.",
    reply: "Re: STEM Robotics Workshop",
  },
  {
    initials: "MW",
    name: "The Wallace Family",
    time: "1d ago",
    text: "Blessings to Dr. Jenkins and the whole team for making every dollar count with such transparency.",
    reply: "Re: Nursery Formula Stock",
  },
];

function Icon({ children, className = "" }) {
  return (
    <span className={`material-symbols-outlined ${className}`.trim()} aria-hidden="true">
      {children}
    </span>
  );
}

function getNeedLabel(need) {
  return need?.title || need?.needTitle || "Community support";
}

function StoryCard({ story }) {
  const [liked, setLiked] = useState(false);

  return (
    <article className="impact-story-card">
      <header className="impact-story-header">
        <div className={`impact-story-avatar impact-story-avatar--${story.imageTone}`}>
          {story.initials}
        </div>
        <div className="impact-story-author">
          <strong>{story.author}</strong>
          <span>{story.time} <i>•</i> {story.location}</span>
        </div>
        <div className="impact-story-badges">
          <span className="impact-role-badge">{story.role}</span>
          <span className="impact-complete-badge">
            <Icon>task_alt</Icon>
            {story.badge}
          </span>
        </div>
      </header>

      <p className="impact-linked-need">
        <Icon>link</Icon>
        Linked Need: {story.needDetail || story.need}
      </p>
      <h3>{story.title}</h3>
      <p className="impact-story-body">{story.body}</p>

      <div className={`impact-story-visual impact-story-visual--${story.imageTone}`}>
        {story.photoPreview ? (
          <img src={story.photoPreview} alt={`Delivery proof for ${story.title}`} />
        ) : (
          <>
            <Icon>{story.imageTone === "green" ? "verified_user" : "photo_library"}</Icon>
            <span>Delivery proof preview</span>
            <small>Review photo for identifying details before sharing</small>
          </>
        )}
      </div>

      <footer className="impact-story-footer">
        <div className="impact-story-stats">
          <button
            type="button"
            className={liked ? "is-liked" : ""}
            aria-pressed={liked}
            onClick={() => {
              setLiked((current) => !current);
            }}
          >
            <Icon>favorite</Icon>
            {story.reactions + (liked ? 1 : 0)} Heart Reactions
          </button>
          <span><Icon>chat_bubble</Icon>{story.comments} Comments</span>
          <span><Icon>outgoing_mail</Icon>{story.notified}</span>
        </div>
        <div className="impact-story-actions">
          <button type="button"><Icon>edit</Icon></button>
          <button type="button"><Icon>visibility</Icon>View Comments ({story.comments})</button>
          <button type="button"><Icon>share</Icon>Public Link</button>
        </div>
      </footer>
    </article>
  );
}

export default function Impact() {
  const { userId, accessToken } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [orphanage, setOrphanage] = useState(null);
  const [needs, setNeeds] = useState([]);
  const [dataError, setDataError] = useState("");
  const [stories, setStories] = useState(INITIAL_STORIES);
  const [storyText, setStoryText] = useState("");
  const [selectedNeed, setSelectedNeed] = useState("");
  const [notifyDonors, setNotifyDonors] = useState(true);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [message, setMessage] = useState("");
  const [guidelinesOpen, setGuidelinesOpen] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    if (!userId) return;
    try {
      const savedDraft = window.sessionStorage.getItem(
        `kindnest-impact-draft-${userId}`
      );
      if (!savedDraft) return;
      const draft = JSON.parse(savedDraft);
      if (typeof draft.storyText === "string") setStoryText(draft.storyText);
      if (typeof draft.selectedNeed === "string") setSelectedNeed(draft.selectedNeed);
      if (typeof draft.notifyDonors === "boolean") {
        setNotifyDonors(draft.notifyDonors);
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? `Could not restore your draft: ${error.message}`
          : "Could not restore your draft."
      );
    }
  }, [userId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(
          `kindnest-impact-draft-${userId || "preview"}`,
          JSON.stringify({ storyText, selectedNeed, notifyDonors })
        );
      } catch (error) {
        setMessage(
          error instanceof Error
            ? `Could not auto-save your draft: ${error.message}`
            : "Could not auto-save your draft."
        );
      }
    }, 500);

    return () => window.clearTimeout(timer);
  }, [userId, storyText, selectedNeed, notifyDonors]);

  useEffect(() => {
    if (!userId) return undefined;

    let active = true;
    Promise.all([
      getOrphanageById(userId),
      getNeedsByOrphanageId(userId),
    ])
      .then(([orphanageData, needsData]) => {
        if (!active) return;
        setOrphanage(orphanageData);
        setNeeds(Array.isArray(needsData) ? needsData : needsData ? [needsData] : []);
        setDataError("");
      })
      .catch((error) => {
        if (!active) return;
        setDataError(error instanceof Error ? error.message : "Could not load portal details.");
      });

    return () => {
      active = false;
    };
  }, [userId]);

  useEffect(() => {
    if (!photo) {
      setPhotoPreview("");
      return undefined;
    }

    const previewUrl = URL.createObjectURL(photo);
    setPhotoPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [photo]);

  const handlePhoto = (file) => {
    setMessage("");
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Choose a JPG, PNG, or WEBP image.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setMessage("The photo must be 15 MB or smaller.");
      return;
    }
    setPhoto(file);
  };

  const saveDraft = () => {
    const draft = { storyText, selectedNeed, notifyDonors };
    try {
      window.sessionStorage.setItem(
        `kindnest-impact-draft-${userId || "preview"}`,
        JSON.stringify(draft)
      );
      setMessage("Draft saved in this browser session.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? `Could not save your draft: ${error.message}`
          : "Could not save your draft."
      );
    }
  };

  const publishStory = async (event) => {
    event.preventDefault();
    const body = storyText.trim();
    if (!body) {
      setMessage("Add a short update before publishing.");
      return;
    }

    const linkedNeed = needs.find(
      (need) => String(need.id || need.needId) === selectedNeed
    );
    if (!linkedNeed) {
      setMessage("Select the sanctuary need this impact update is about.");
      return;
    }

    setIsPublishing(true);
    setMessage("");
    let storyPhoto = "";
    try {
      if (photo) {
        storyPhoto = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === "string") {
              resolve(reader.result);
            } else {
              reject(new Error("Could not read the selected photo."));
            }
          };
          reader.onerror = () => {
            reject(reader.error || new Error("Could not read the selected photo."));
          };
          reader.readAsDataURL(photo);
        });
      }
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not prepare the selected photo."
      );
      setIsPublishing(false);
      return;
    }

    const title = body.split(/[.!?]/, 1)[0].trim() || "Impact Update";
    const now = new Date();
    const newStory = {
      id: `local-${now.getTime()}`,
      author: orphanage?.directorFullName || orphanage?.directorName || "Sanctuary team",
      role: "Sanctuary Update",
      initials: (orphanage?.directorFullName || "KN")
        .split(/\s+/)
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase(),
      time: "Added just now",
      location: orphanage?.physicalFacilityAddress || "Verified partner",
      need: getNeedLabel(linkedNeed),
      needDetail: getNeedLabel(linkedNeed),
      title: title.length > 100 ? `${title.slice(0, 97)}...` : title,
      body,
      imageTone: "teal",
      reactions: 0,
      comments: 0,
      notified: notifyDonors ? "Donor notifications selected" : "Notifications are off",
      badge: "Preview",
      photoPreview: storyPhoto,
      audience: "direct",
    };

    setStories((current) => [newStory, ...current]);
    setStoryText("");
    setPhoto(null);
    const publishMessage = accessToken
      ? "Added to this page preview. It is not shared with donors or the public until the impact-update service is connected."
      : "Added to this page preview. Sign in to publish updates to donors.";
    setMessage(publishMessage);
    try {
      window.sessionStorage.removeItem(
        `kindnest-impact-draft-${userId || "preview"}`
      );
    } catch (error) {
      setMessage(
        `${publishMessage} Draft cleanup failed: ${
          error instanceof Error ? error.message : "storage is unavailable."
        }`
      );
    }
    setIsPublishing(false);
  };

  const displayName =
    orphanage?.officialLegalName ||
    orphanage?.organizationName ||
    orphanage?.orphanageName ||
    "Grace Haven Home";
  const director =
    orphanage?.directorFullName || orphanage?.directorName || "Licensed Administrator";

  return (
    <div className="impact-page">
      <Navbar
        activeLink="portal"
        avatarInitial={director.charAt(0).toUpperCase()}
        showVerifiedBadge
        showMessages={false}
        hasNotification
      />

      <aside className="impact-sidebar">
        <div>
          <p className="impact-sidebar-title">Orphanage Management</p>
          <nav aria-label="Orphanage management">
            <button type="button" onClick={() => navigate("/orphanagePortal")}>
              <Icon>dashboard</Icon>Overview Dashboard
            </button>
            <button type="button" className="is-active" aria-current="page">
              <Icon>campaign</Icon>Impact Updates
            </button>
            <button type="button" onClick={() => navigate("/orphanage-profile")}>
              <Icon>manage_accounts</Icon>Sanctuary Profile
            </button>
            <button type="button" onClick={() => navigate("/orphanagePortal/audit-compliance")}>
              <Icon>verified_user</Icon>Audit &amp; Compliance
            </button>
            <button type="button" onClick={() => navigate("/donor-messages")}>
              <Icon>mail</Icon>Donor Messages
            </button>
          </nav>
        </div>

        <div className="impact-partner-card">
          <strong><Icon>verified_user</Icon>Verified Partner</strong>
          <p>ID: {orphanage?.registrationNumber || userId || "ORPH-2024-8841"}<br />Active Credential</p>
          <span aria-label="Credential active" />
        </div>
      </aside>

      <main className="impact-main">
        <div className="impact-content">
          <header className="impact-page-heading">
            <div>
              <div className="impact-eyebrow">
                <span><Icon>verified</Icon>Verified Impact Ledger</span>
                <small>Sanctuary Node: {orphanage?.registrationNumber || "GCS-TX-041"}</small>
              </div>
              <h1>Impact Updates &amp; Delivery Proofs</h1>
              <p>Share high-fidelity photos, unboxing receipts, and progress stories directly with the benefactors who funded your sanctuary&apos;s urgent needs.</p>
            </div>
            <div className="impact-heading-actions">
              <button type="button" className="impact-secondary-button" onClick={() => setGuidelinesOpen((open) => !open)}>
                <Icon>policy</Icon>Delivery Photo Guidelines
              </button>
              <button type="button" className="impact-primary-button" onClick={() => document.getElementById("impact-composer")?.scrollIntoView({ behavior: "smooth" })}>
                <Icon>add_circle</Icon>Post New Impact Story
              </button>
            </div>
          </header>

          {(guidelinesOpen || dataError) && (
            <section className={`impact-notice${dataError ? " is-error" : ""}`} role={dataError ? "alert" : "region"}>
              <div>
                <strong>{dataError ? "Portal details could not be loaded" : "Delivery photo guidelines"}</strong>
                <p>{dataError || "Photograph delivered items and receipts only. Keep children’s faces, names, school details, and identifying documents out of frame. Remove metadata when possible and share only with the intended donor audience."}</p>
              </div>
              <button type="button" aria-label="Close notice" onClick={() => { setGuidelinesOpen(false); setDataError(""); }}>
                <Icon>close</Icon>
              </button>
            </section>
          )}

          <section className="impact-metrics" aria-label="Impact ledger summary">
            <article>
              <span className="impact-metric-icon coral"><Icon>campaign</Icon></span>
              <div><strong>42 <small>↗ +4 this mo</small></strong><span>Stories Published</span><p>All updates public &amp; archived</p></div>
            </article>
            <article>
              <span className="impact-metric-icon aqua"><Icon>mark_email_read</Icon></span>
              <div><strong>94.6% <small>Top 5%</small></strong><span>Donor Read Rate</span><p>Opened within 48 hours</p></div>
            </article>
            <article>
              <span className="impact-metric-icon mint"><Icon>local_shipping</Icon></span>
              <div><strong>128 <small>100% Match</small></strong><span>Verified Deliveries</span><p>Tamper-evident barcode tagged proofs</p></div>
            </article>
            <article>
              <span className="impact-metric-icon blush"><Icon>reviews</Icon></span>
              <div><strong>340 <small>Letters</small></strong><span>Thank-You Notes Sent</span><p>Average reply time: 1.4 days</p></div>
            </article>
          </section>

          <div className="impact-columns">
            <section className="impact-feed">
              <form className="impact-composer impact-panel" id="impact-composer" onSubmit={publishStory}>
                <header className="impact-composer-heading">
                  <div className="impact-panel-icon"><Icon>edit_note</Icon></div>
                  <div><h2>Draft a Quick Impact Update</h2><p>Update supporters in real-time with photo receipts and heartfelt milestones.</p></div>
                  <span className="impact-autosave"><Icon>cloud_done</Icon>Auto-Draft Saved</span>
                </header>

                <div className="impact-form-row impact-form-row--single">
                  <label>
                    <span>Link to Active Sanctuary Need</span>
                    <select
                      required
                      value={selectedNeed}
                      onChange={(event) => setSelectedNeed(event.target.value)}
                    >
                      <option value="">Select a need to link</option>
                      {needs.map((need, index) => (
                        <option key={need.id || need.needId || index} value={need.id || need.needId}>
                          {getNeedLabel(need)}
                        </option>
                      ))}
                      {needs.length === 0 && <option value="">No active needs available</option>}
                    </select>
                  </label>
                </div>

                <div className="impact-public-default">
                  <Icon>public</Icon>
                  <p>
                    <strong>Donors + public by default</strong>
                    Updates are intended for public viewing. Donors who funded the linked need are notified when enabled below.
                  </p>
                </div>

                <label className="impact-field-label" htmlFor="impact-update-text">Public Impact Update</label>
                <textarea
                  id="impact-update-text"
                  value={storyText}
                  onChange={(event) => setStoryText(event.target.value)}
                  placeholder="Describe how the linked need was fulfilled. Share only information and photos that are safe for the public."
                  rows={4}
                />

                <input
                  ref={fileInputRef}
                  className="impact-file-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => handlePhoto(event.target.files?.[0])}
                />
                <div
                  className={`impact-upload-zone${photoPreview ? " has-photo" : ""}`}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    handlePhoto(event.dataTransfer.files?.[0]);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label="Choose a delivery photo"
                >
                  {photoPreview ? (
                    <>
                      <img src={photoPreview} alt="Selected delivery proof preview" />
                      <span className="impact-upload-overlay">Change delivery proof photo</span>
                    </>
                  ) : (
                    <>
                      <span className="impact-upload-icon"><Icon>add_a_photo</Icon></span>
                      <strong>Drop a photo of children&apos;s thank-you drawings here</strong>
                      <span>JPG, PNG, or WEBP up to 15MB. Review the image for location data and identifying details before sharing.</span>
                      <span className="impact-privacy-tags"><b><Icon>verified_user</Icon>Child privacy checklist</b><b><Icon>qr_code_scanner</Icon>Delivery slip checklist</b></span>
                    </>
                  )}
                </div>

                {message && <p className="impact-form-message" role="status">{message}</p>}

                <footer className="impact-composer-footer">
                  <label className="impact-notify-toggle">
                    <input type="checkbox" checked={notifyDonors} onChange={(event) => setNotifyDonors(event.target.checked)} />
                    <span>Auto-notify all verified donors who funded this item</span>
                  </label>
                  <div>
                    <button type="button" className="impact-save-button" onClick={saveDraft}>Save Draft</button>
                    <button type="submit" className="impact-publish-button" disabled={isPublishing}><Icon>publish</Icon>{isPublishing ? "Preparing Update..." : "Publish Verified Impact Update"}</button>
                  </div>
                </footer>
              </form>

              {stories.map((story) => (
                <StoryCard key={story.id} story={story} />
              ))}
            </section>

            <aside className="impact-rail">
              <section className="impact-panel impact-protocol">
                <header><span className="impact-panel-icon green"><Icon>shield</Icon></span><div><h2>Child Protection Protocol</h2><p>KindNest Zero-Exploitation Standards</p></div></header>
                <ul>
                  <li><Icon>verified_user</Icon><div><strong>Facial Privacy Standards</strong><p>No identifiable full-face closeups of minors under 13 without state-certified guardian waivers. Use our automatic soft-blur tool.</p></div></li>
                  <li><Icon>badge</Icon><div><strong>Zero-Last-Name Rule</strong><p>Always redact personal identifying tags, dormitory room numbers, and medical charts in all posted photos.</p></div></li>
                  <li><Icon>policy</Icon><div><strong>Staff-In-Frame Rule</strong><p>At least one accredited staff member or courier driver must appear in batch delivery proof photos.</p></div></li>
                </ul>
                <button type="button" className="impact-manual-button" onClick={() => setGuidelinesOpen(true)}><Icon>download</Icon>View Compliance Checklist</button>
              </section>

              <section className="impact-panel impact-trust-panel">
                <header><h2>Sanctuary Trust Rating</h2><span className="impact-tier">Tier 1<br />Elite</span></header>
                <div className="impact-gold-seal"><span><Icon>military_tech</Icon></span><div><strong>Gold Reporting Seal 2024</strong><p>Awarded for 100% on-time proof logs across 128 shipments.</p></div></div>
                <div className="impact-progress-row"><span>Proof Delivery Within 72 Hours</span><b>100% (Industry Avg. 72%)</b><i><em style={{ width: "100%" }} /></i></div>
                <div className="impact-progress-row"><span>Receipt Accuracy Score</span><b>99.2%</b><i><em style={{ width: "99.2%" }} /></i></div>
                <div className="impact-progress-row"><span>Benefactor Satisfaction Index</span><b>4.98 / 5.0</b><i><em style={{ width: "99%" }} /></i></div>
              </section>

              <section className="impact-panel impact-wishes">
                <header><h2><Icon>favorite</Icon>Recent Donor Wishes</h2><span>12<br />Unread</span></header>
                {RECENT_WISHES.map((wish) => (
                  <article key={wish.name}>
                    <div className="impact-wish-heading">
                      <span>{wish.initials}</span><strong>{wish.name}</strong><small>{wish.time}</small>
                    </div>
                    <p>&ldquo;{wish.text}&rdquo;</p>
                    <footer><span>{wish.reply}</span><button type="button" onClick={() => navigate("/donor-messages")}>Reply</button></footer>
                  </article>
                ))}
                <button type="button" className="impact-view-messages" onClick={() => navigate("/donor-messages")}>View All 340 Benefactor Messages</button>
              </section>

              <section className="impact-tip">
                <Icon>lightbulb</Icon>
                <div><strong>Did You Know?</strong><p>Donors who receive a verified photo update within 48 hours of campaign completion are 3.8x more likely to fund your next wishlist item.</p></div>
              </section>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
