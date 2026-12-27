import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import {
  getNeedsByOrphanageId,
  getOrphanageById,
  getOrphanagePhotoUrl,
  getOrphanageProfile,
} from "./api";
import { mapApiNeed } from "./needUtils";
import { formatINR } from "./currency";
import "./PublicSanctuaryProfile.css";

function firstText(...values) {
  return values.find((value) => typeof value === "string" && value.trim())?.trim() || "";
}

function NeedCard({ need, orphanageName }) {
  return (
    <article className="public-home-need">
      {need.image && <img src={need.image} alt="" className="public-home-need__image" />}
      <div className="public-home-need__content">
        <span className="public-home-need__category">{need.categoryLabel}</span>
        <h3>{need.title}</h3>
        {need.description && <p>{need.description}</p>}
        {need.goal > 0 && (
          <div className="public-home-need__progress">
            <div className="public-home-need__progress-labels">
              <span>{formatINR(need.raised)} raised</span>
              <span>{formatINR(need.goal)} goal</span>
            </div>
            <div
              className="public-home-need__track"
              role="progressbar"
              aria-label={`${need.title} funding progress`}
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow={need.percent}
            >
              <span style={{ width: `${need.percent}%` }} />
            </div>
          </div>
        )}
        <Link className="public-home-need__link" to={`/needs/${encodeURIComponent(need.id)}`}>
          View request <span aria-hidden="true">→</span>
        </Link>
      </div>
      <span className="public-home-need__home">{orphanageName}</span>
    </article>
  );
}

export default function PublicSanctuaryProfile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [needs, setNeeds] = useState([]);
  const [loadedId, setLoadedId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      getOrphanageById(id),
      getOrphanageProfile(id).catch(() => null),
      getNeedsByOrphanageId(id).catch(() => []),
    ])
      .then(([record, detail, rawNeeds]) => {
        if (!record || typeof record !== "object") {
          throw new Error("This home could not be found in the directory.");
        }

        const home = {
          ...record,
          ...(detail && typeof detail === "object" ? detail : {}),
        };
        const mappedNeeds = Array.isArray(rawNeeds)
          ? rawNeeds.flatMap((item) => {
              try {
                return [mapApiNeed(item)];
              } catch {
                return [];
              }
            })
          : [];

        if (active) {
          setProfile(home);
          setNeeds(mappedNeeds);
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load this home. Please try again."
          );
        }
      })
      .finally(() => {
        if (active) setLoadedId(id);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const loading = loadedId !== id;

  const name = firstText(
    profile?.displayName,
    profile?.officialLegalName,
    profile?.organizationName,
    profile?.orphanageName
  ) || "Children's home";
  const location = firstText(
    profile?.physicalFacilityAddress,
    profile?.facilityAddress,
    profile?.address,
    profile?.location
  );
  const about = firstText(
    profile?.shortDescription,
    profile?.aboutUs,
    profile?.mission,
    profile?.publicStory,
    profile?.description
  );
  const photo = getOrphanagePhotoUrl(
    profile?.profilePhotoUrl || profile?.publicProfileImageUrl || profile?.photoUrl
  );

  return (
    <div className="public-home-page">
      <Navbar activeLink="sanctuaries" />
      <main className="public-home-main">
        <div className="public-home-container">
          <Link className="public-home-back" to="/sanctuaries">← All homes</Link>

          {loading ? (
            <p className="public-home-state" role="status">Loading home profile…</p>
          ) : error ? (
            <section className="public-home-state public-home-state--error" role="alert">
              <h1>Could not load this home</h1>
              <p>{error}</p>
              <Link to="/sanctuaries">Return to the home directory</Link>
            </section>
          ) : (
            <>
              <header className="public-home-hero">
                {photo && <img src={photo} alt="" className="public-home-hero__image" />}
                <div className="public-home-hero__copy">
                  <p className="public-home-eyebrow">Home profile</p>
                  <h1>{name}</h1>
                  {location && <p className="public-home-location">{location}</p>}
                  {profile?.registrationNumber && (
                    <p className="public-home-registration">
                      Registration: {profile.registrationNumber}
                    </p>
                  )}
                </div>
              </header>

              {about && (
                <section className="public-home-about">
                  <h2>About this home</h2>
                  <p>{about}</p>
                </section>
              )}

              <section className="public-home-needs" aria-labelledby="public-home-needs-title">
                <div className="public-home-section-heading">
                  <div>
                    <p className="public-home-eyebrow">Requests</p>
                    <h2 id="public-home-needs-title">Current needs</h2>
                  </div>
                  <Link to="/needs">Browse all needs</Link>
                </div>
                {needs.length ? (
                  <div className="public-home-need-grid">
                    {needs.map((need) => (
                      <NeedCard key={need.id} need={need} orphanageName={name} />
                    ))}
                  </div>
                ) : (
                  <p className="public-home-empty">This home has no current needs listed.</p>
                )}
              </section>

              <section className="public-home-contact">
                <h2>Would you like to get in touch?</h2>
                <p>Use the contact information shared by the home, or browse other requests.</p>
                <div>
                  {profile?.officialWorkEmail && (
                    <a href={`mailto:${profile.officialWorkEmail}`}>{profile.officialWorkEmail}</a>
                  )}
                  {profile?.directPhoneNumber && (
                    <a href={`tel:${profile.directPhoneNumber}`}>{profile.directPhoneNumber}</a>
                  )}
                  <Link to="/needs">Browse needs</Link>
                </div>
              </section>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
