import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './OrphanageList.css';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import {
  getAllOrphanages,
  getOrphanagePhotoUrl,
  getTotalChildrenInCare,
} from './api';
import defaultOrphanagePhoto from './assets/hero.png';

const FALLBACK_SANCTUARY_PHOTOS = [
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAmyU0EbK5QGYzyNUQiSiMbP5AiN3BfDP6S5-Z69CMaIAEleON-aG_R4h73AuXmD-ZKw9dKZZB0qLAmbIBk8CUjH4Mhs9T31qRGYwhwVDKD4YjKlLxQDVCxuf6hV4dxWi2MkYHmGtlfopYgpl180F21wV3AvPM1IgpZMipruOXCVivSXZinwrx6fABAUGlzxk01_EeyUsie2aZ-zKzKhrXCyS5uz5Ud1Nk0kidvMaW-qTlMbqtCDT7P',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBqLWM3eugVcnFKTgsCjVKYcDZqrD7p6Ci7CfyC4xkA5pNhwPZfux8y7z3oinW_PgvZUMutfU7Zb1U9YG3Hh8tI1NbZpUHbklgkJQd5Q0f97wB5sIyJv7fICdIPghpL7MLLlddcqE7an2T8sdsAlb0mJ8Uwh-syadkYIb3_Oo1k8Rl9CP8g-KFuKigtBIPVa4H_ZN0joI_gz9AR8fkyb52mDqV1NV-xXYSD_9KL1h_X2w-6_NTVt7n5',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAqTJfi8FSCMgIrWWsu7lHxS1OacR8E1E9OxJ-lf8Lo8oh5hpyY7M8XYOM80-bjoYAyazrwmT9H5p2PMYiacjHhLssXrtbZYIu2AhpzjkKVi6SfnUllSv4zGF1DRIvAjxX4lTx2540-kC_TneT5wrE2S5SO-vQlXFFuqGUCTQ4KMdeVsSgAu5-UdYJwrVKWYshrWqf6A0spewAghWi2EP3UOX7QWJFYXx1oXTlIH7cnlABU9JsCvmCj',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAWmifNdv220JcALfnLV_uX3bJRWX9nMTGHRPAqRzQYUfJ497fwU6m6e-vVU6HNqqnVJV0dJOMsV8vR9MNeKVGaxIBIEH80WHuoNbvSAzybv1FXbyMsiejjbqNNJeQ4ixx0K06OqS7l0pfhwq1PxT41fQZJ-LkELyHD1iGIyX6REhCscPjooU_Zl0n5KoJ8n4K8hOPDOlsVEMyBDSYNBSCvnirgv18UJlad2n3b8Ac6iouH50ztdBgu',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBfl1919quTjKFdrsC1P1GrM7C7Pjk2aUiOH65Itv9077a7WQySzLbYJcSHMOJ12Ta5CYj3hPV485cx0aKAiMuxdCVnC3Fgu2FxqH2BKVeica5xUxPCoTVubGYMvCTnN4bAluXd5z5gr-9SonAcz_7qlOjuMepKWMYfXZ6DarsDtpYKWqg23zBk5n2V_SvM8Z0su4BBe2nxgB8z_M_zBIcfEcXBt3G-4p2tD4SRbANr9fwxfU9std4i',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAAV5uUIQtYybAVKfAEPQ0C_01-zKNilPGAfRCT_KL9jYiVaxEda1BNJWsO3-bYgoCB84gWJHzVRR5WPC2Sc775SHr6G0gndtoCMFbOeX5rV-QAGAEBtcTzg9aBcuqIDZ60JoYBtNT4i6XnljkdHVA4TDNFzNfdjoBxlAFy28xk16DtQhCXK2Ug-YzBI9PbPZNrDhD8b3fouhUgSV0MW8DNK1J7lAlC2NYvX0h7N49KR3cxIWS66Hgx',
];

const FILTER_CHIPS = ['All', 'Urgent Needs', 'Education', 'Nutrition', 'Medical', 'Shelter & Care'];

const VERIFICATION_STEPS = [
  {
    num: '01',
    title: 'Explore home profiles',
    desc: 'Learn about participating homes and review the profile information they share.',
    foot: 'Home information',
    tone: '',
  },
  {
    num: '02',
    title: 'Direct Need Listing',
    desc: 'Browse current requests and read the details provided with each need.',
    foot: 'Request details',
    tone: 'tertiary',
  },
  {
    num: '03',
    title: 'Choose how to help',
    desc: 'Open a request to see whether it accepts funding or in-kind support.',
    foot: 'Support options',
    tone: '',
  },
  {
    num: '04',
    title: 'Follow available updates',
    desc: 'Homes can share updates about their requests and the support they receive.',
    foot: 'Updates when available',
    tone: 'tertiary',
  },
];

function Icon({ name, className = '', filled = false }) {
  return (
    <span className={`kn-icon ${filled ? 'filled' : ''} ${className}`.trim()}>
      {name}
    </span>
  );
}

function Header() {
  return <Navbar activeLink="sanctuaries" />;
}

function TrustBar({ count, childrenCount, childrenCountError }) {
  return (
    <div className="kn-trust-bar">
      <div className="kn-trust-item">
        <div className="kn-trust-icon blue">
          <Icon name="apartment" />
        </div>
        <div>
          <p className="kn-trust-value">{count}</p>
          <p className="kn-trust-label">Registered homes</p>
        </div>
      </div>

      <div className="kn-trust-item">
        <div className="kn-trust-icon rose">
          <Icon name="child_care" />
        </div>
        <div>
          <p
            className={`kn-trust-value${childrenCount === null ? ' kn-trust-value--status' : ''}`}
          >
            {childrenCountError
              ? 'Unavailable'
              : childrenCount === null
                ? 'Loading…'
                : childrenCount.toLocaleString()}
          </p>
          <p className="kn-trust-label">Children in care</p>
          {childrenCountError && (
            <p className="kn-trust-error" role="status">
              Could not load total: {childrenCountError}
            </p>
          )}
        </div>
      </div>

    </div>
  );
}

function FilterBar({
  searchTerm,
  setSearchTerm,
  selectedCategory,
  setSelectedCategory,
  selectedVerification,
  setSelectedVerification,
  activeChip,
  setActiveChip,
  viewMode,
  setViewMode,
}) {
  return (
    <div className="kn-filter-card">
      <div className="kn-search-row">
        <div className="kn-search-field">
          <Icon name="search" />
          <input
            id="sanctuary-search"
            placeholder="Search by sanctuary name, city, state, or director..."
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="kn-select-field">
          <Icon name="category" className="leading" />
          <select
            aria-label="Filter by care focus"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="All">All focus areas</option>
            <option value="Shelter & Care">Shelter &amp; Care</option>
            <option value="Education">Education</option>
            <option value="Nutrition">Nutrition</option>
            <option value="Medical">Medical</option>
          </select>
          <Icon name="expand_more" className="trailing" />
        </div>

        <div className="kn-select-field">
          <Icon name="verified_user" className="leading" />
          <select
            aria-label="Filter by verification"
            value={selectedVerification}
            onChange={(e) => setSelectedVerification(e.target.value)}
          >
            <option value="All">All verification levels</option>
            <option value="Level 3 Verified">Level 3 Verified</option>
            <option value="Level 2 Verified">Level 2 Verified</option>
          </select>
          <Icon name="expand_more" className="trailing" />
        </div>
      </div>

      <div className="kn-filter-row">
        <div className="kn-chips">
          {FILTER_CHIPS.map((chip) => (
            <button
              key={chip}
              className={`kn-chip ${activeChip === chip ? 'active' : ''}`}
              onClick={() => setActiveChip(chip)}
              type="button"
            >
              {chip}
            </button>
          ))}
        </div>

        <div className="kn-filter-right">
          <div className="kn-level-pill">
            <Icon name="verified" />
            <span>Audit-backed</span>
          </div>
          <div className="kn-view-toggle" role="group" aria-label="View mode">
            <button
              aria-label="Grid view"
              className={viewMode === 'grid' ? 'active' : ''}
              onClick={() => setViewMode('grid')}
              type="button"
            >
              <Icon name="grid_view" />
            </button>
            <button
              aria-label="List view"
              className={viewMode === 'list' ? 'active' : ''}
              onClick={() => setViewMode('list')}
              type="button"
            >
              <Icon name="view_list" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function firstText(...values) {
  return values.find((value) => typeof value === 'string' && value.trim())?.trim() || '';
}

function mapOrphanage(record, index) {
  const data = record && typeof record === 'object' ? record : {};
  const recordId = data.id || data.registrationId || data.orphanageId;
  const name =
    firstText(
      data.officialLegalName,
      data.organizationName,
      data.orphanageName,
      data.name
    ) || 'Registered home';
  const photos =
    data.photos || data.images || data.photoUrls || data.imageUrls;
  const photo = Array.isArray(photos)
    ? photos.find(Boolean)
    : photos ||
    data.profilePhoto ||
    data.photo ||
    data.image ||
    data.profilePhotoUrl ||
    data.photoUrl ||
    data.imageUrl;

  const fallbackImage =
    FALLBACK_SANCTUARY_PHOTOS[index % FALLBACK_SANCTUARY_PHOTOS.length] ||
    defaultOrphanagePhoto;

  return {
    id: recordId || `${name}-${index}`,
    profilePath: recordId
      ? `/sanctuary-profile/${encodeURIComponent(recordId)}`
      : '/sanctuaries',
    name,
    location:
      firstText(
        data.physicalFacilityAddress,
        data.facilityAddress,
        data.address,
        data.location
      ) || '',
    director:
      firstText(data.directorFullName, data.directorName),
    capacity:
      data.licensedChildCapacity ??
      data.licensedCapacity ??
      data.capacity ?? null,
    registrationNumber: firstText(data.registrationNumber),
    phone: firstText(data.directPhoneNumber, data.phoneNumber, data.phone),
    email: firstText(data.officialWorkEmail, data.email),
    category: firstText(data.category, data.focusArea),
    urgent: data.urgent === true,
    verifiedLabel: firstText(data.verifiedLabel),
    needLabel: firstText(data.needLabel),
    needPct: typeof data.needPct === 'number' ? data.needPct : null,
    raised: firstText(data.raised),
    goal: firstText(data.goal),
    remaining: firstText(data.remaining),
    needTone: firstText(data.needTone) || 'primary',
    needExtra: firstText(data.needExtra),
    proofRate: firstText(data.proofRate),
    campaignsCount: firstText(data.campaignsCount),
    image: getOrphanagePhotoUrl(photo) || fallbackImage,
    fallbackImage,
  };
}

function SanctuaryCard({ sanctuary }) {
  const details = [
    sanctuary.capacity && {
      label: 'Licensed capacity',
      value: `${sanctuary.capacity} Children`,
    },
    sanctuary.director && { label: 'Director', value: sanctuary.director },
  ].filter(Boolean);

  return (
    <article className="kn-card">
      <div className="kn-card-media">
        <img
          alt={sanctuary.name}
          className="kn-card-img"
          src={sanctuary.image}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src =
              sanctuary.fallbackImage &&
                event.currentTarget.src !== sanctuary.fallbackImage
                ? sanctuary.fallbackImage
                : defaultOrphanagePhoto;
          }}
        />
        <div className="kn-card-badges">
          {sanctuary.verifiedLabel && (
            <span className="kn-badge tertiary">
              <Icon name="verified" />
              {sanctuary.verifiedLabel}
            </span>
          )}
          {sanctuary.urgent && (
            <span className="kn-badge primary">
              <Icon name="priority_high" />
              Urgent Need
            </span>
          )}
        </div>
        {sanctuary.registrationNumber && (
          <div className="kn-license-pill">
            Reg: {sanctuary.registrationNumber}
          </div>
        )}
      </div>

      <div className="kn-card-body">
        <div>
          <h3 className="kn-card-title">{sanctuary.name}</h3>
          {sanctuary.location && (
            <p className="kn-card-location">
              <Icon name="location_on" />
              {sanctuary.location}
            </p>
          )}

          {details.length > 0 && (
            <div className="kn-meta-bar">
              {details.map((detail) => (
                <div key={detail.label}>
                  <span className="label">{detail.label}</span>
                  <span className="value" title={String(detail.value)}>
                    {detail.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {sanctuary.needLabel && <div className="kn-need-box">
            <div className="kn-need-top">
              <span className={`kn-need-label ${sanctuary.needTone}`}>
                <Icon name="volunteer_activism" />
                {sanctuary.needLabel}
              </span>
              <span className="kn-need-pct">{sanctuary.needPct}%</span>
            </div>
            <div className="kn-progress-track">
              <div
                className={`kn-progress-fill ${sanctuary.needTone}`}
                style={{ width: `${sanctuary.needPct}%` }}
              />
            </div>
            <div className="kn-need-targets">
              <span>
                Raised <strong>{sanctuary.raised}</strong> of {sanctuary.goal}
              </span>
              <span className={`remaining ${sanctuary.needTone}`}>
                {sanctuary.remaining}
              </span>
            </div>
            {sanctuary.needExtra && (
              <div className="kn-need-extra">
                <Icon name="inventory_2" />
                <span className="text">{sanctuary.needExtra}</span>
              </div>
            )}
          </div>}

          {(sanctuary.proofRate || sanctuary.campaignsCount) && (
            <div className="kn-stat-row">
              {sanctuary.proofRate && <span className="kn-stat">
                <Icon name="receipt_long" className="tertiary" />
                {sanctuary.proofRate}
              </span>}
              {sanctuary.campaignsCount && <span className="kn-stat">
                <Icon name="check_circle" className="secondary" />
                {sanctuary.campaignsCount}
              </span>}
            </div>
          )}

          {(sanctuary.phone || sanctuary.email) && (
            <div className="kn-orphanage-contact">
              {sanctuary.phone && (
                <a href={`tel:${sanctuary.phone}`}>
                  <Icon name="call" />
                  {sanctuary.phone}
                </a>
              )}
              {sanctuary.email && (
                <a href={`mailto:${sanctuary.email}`}>
                  <Icon name="mail" />
                  {sanctuary.email}
                </a>
              )}
            </div>
          )}
        </div>

        <div className="kn-card-ctas">
          <Link className="kn-btn-ghost" to={sanctuary.profilePath || '/sanctuary-profile'}>
            View Profile
          </Link>
          <Link className="kn-btn-solid primary" to={sanctuary.profilePath || '/sanctuary-profile'}>
            Support Needs
          </Link>
        </div>
      </div>
    </article>
  );
}

function MapBanner() {
  return (
    <section className="kn-map-banner" aria-label="Explore the home directory">
      <div className="kn-map-grid">
        <div className="kn-map-copy">
          <div className="kn-map-eyebrow">
            <Icon name="public" />
            Community directory
          </div>
          <h2 className="kn-map-h2">Find a home to learn about</h2>
          <p className="kn-map-desc">
            Browse registered homes and the information they share about their work.
          </p>
          <div className="kn-map-actions">
            <Link className="kn-map-btn primary-fill" to="/sanctuaries">
              <Icon name="visibility" />
              Browse homes
            </Link>
            <Link className="kn-map-btn ghost-fill" to="/needs">
              <Icon name="inventory_2" />
              Browse Active Needs
            </Link>
          </div>
        </div>

        <div className="kn-map-preview">
          <div
            className="kn-map-preview-inner"
            style={{
        backgroundImage: `url(${defaultOrphanagePhoto})`,
            }}
          >
            <div className="kn-map-tint" />
            <div className="kn-map-pin p1">
              <Icon name="location_on" />
            </div>
            <div className="kn-map-pin p2">
              <Icon name="apartment" />
            </div>
            <div className="kn-map-chip">
              <span className="dot" />
              <span>Home directory</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function VerificationSteps() {
  return (
    <section className="kn-steps-section">
      <div className="kn-steps-head">
        <span className="kn-steps-eyebrow">How KindNest Verifies</span>
        <h2 className="kn-steps-h2">Accountability at every step</h2>
        <p className="kn-steps-desc">
          From legal registration checks to signed delivery receipts, every contribution is tracked end to end.
        </p>
      </div>

      <div className="kn-steps-grid">
        {VERIFICATION_STEPS.map((step) => (
          <div className="kn-step-card" key={step.num}>
            <div>
              <div className="kn-step-num">{step.num}</div>
              <h3 className="kn-step-title">{step.title}</h3>
              <p className="kn-step-desc">{step.desc}</p>
            </div>
            <div className={`kn-step-foot ${step.tone}`.trim()}>
              <Icon name="verified" />
              <span>{step.foot}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function InviteBanner() {
  return (
    <section className="kn-invite-banner">
      <div className="kn-invite-left">
        <div className="kn-invite-icon">
          <Icon name="add_business" />
        </div>
        <div>
          <h3 className="kn-invite-title">Operate a licensed orphanage or sanctuary?</h3>
          <p className="kn-invite-desc">
            Apply for KindNest verification to publish direct supply wishlists and connect with vetted donors.
          </p>
        </div>
      </div>
      <Link className="kn-invite-btn" to="/orphanage-registration">
        <Icon name="arrow_forward" />
        Register Your Sanctuary
      </Link>
    </section>
  );
}

export default function KindNestDirectory() {
  const [orphanages, setOrphanages] = useState([]);
  const [childrenCount, setChildrenCount] = useState(null);
  const [childrenCountError, setChildrenCountError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedVerification, setSelectedVerification] = useState('All');
  const [activeChip, setActiveChip] = useState('All');
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    let isCurrent = true;

    getAllOrphanages()
      .then((records) => {
        if (isCurrent) setOrphanages(records);
      })
      .catch((error) => {
        if (isCurrent) {
          setLoadError(error.message || 'Could not load orphanages.');
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  useEffect(() => {
    let isCurrent = true;

    getTotalChildrenInCare()
      .then((count) => {
        if (isCurrent) setChildrenCount(count);
      })
      .catch((error) => {
        if (isCurrent) {
          setChildrenCountError(
            error.message || 'Could not load children in care total.'
          );
        }
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  const sanctuaryRecords = orphanages.map(mapOrphanage);

  const query = searchTerm.trim().toLowerCase();
  const visibleSanctuaries = sanctuaryRecords.filter((sanctuary) => {
    const matchesQuery =
      !query ||
      [
        sanctuary.name,
        sanctuary.location,
        sanctuary.director,
        sanctuary.phone,
        sanctuary.email,
        sanctuary.registrationNumber,
        sanctuary.category,
      ].some((value) => String(value || '').toLowerCase().includes(query));

    const matchesCategory =
      selectedCategory === 'All' || sanctuary.category === selectedCategory;

    const matchesVerification =
      selectedVerification === 'All' ||
      sanctuary.verifiedLabel === selectedVerification;

    const matchesChip =
      activeChip === 'All' ||
      (activeChip === 'Urgent Needs'
        ? sanctuary.urgent
        : sanctuary.category === activeChip);

    return (
      matchesQuery && matchesCategory && matchesVerification && matchesChip
    );
  });

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setSelectedVerification('All');
    setActiveChip('All');
  };

  return (
    <div className="kn-root">
      <Header />
      <main className="kn-main">
        <div className="kn-hero-wrap">
          <div className="kn-glow a" />
          <div className="kn-glow b" />
          <div
            className="kn-container"
            style={{
              paddingTop: '1.5rem',
              paddingBottom: '1.5rem',
              position: 'relative',
            }}
          >
            <nav aria-label="Breadcrumb" className="kn-breadcrumb">
              <Link to="/">Home</Link>
              <Icon name="chevron_right" />
              <span className="current">Sanctuaries</span>
            </nav>

            <div className="kn-hero-head">
              <div className="kn-hero-copy">
                <div className="kn-badge-verified">
                  <Icon name="verified_user" />
                  Community directory
                </div>
                <h1 className="kn-h1">Children&apos;s Homes &amp; Sanctuaries</h1>
                <p className="kn-hero-desc">
                  Explore registered homes, learn about their work, and see the needs currently available to support.
                </p>
              </div>
              <div className="kn-register-cta">
                <Link className="kn-register-pill" to="/orphanage-registration">
                  <Icon name="add_business" />
                  <span>Register an orphanage</span>
                  <span className="link">Apply now</span>
                </Link>
              </div>
            </div>

            <TrustBar
              count={sanctuaryRecords.length}
              childrenCount={childrenCount}
              childrenCountError={childrenCountError}
            />

            <FilterBar
              activeChip={activeChip}
              searchTerm={searchTerm}
              selectedCategory={selectedCategory}
              selectedVerification={selectedVerification}
              setActiveChip={setActiveChip}
              setSearchTerm={setSearchTerm}
              setSelectedCategory={setSelectedCategory}
              setSelectedVerification={setSelectedVerification}
              setViewMode={setViewMode}
              viewMode={viewMode}
            />

            <div className="kn-results-row">
              <div className="kn-results-text">
                <span>
                  Showing <strong>{visibleSanctuaries.length}</strong> of{' '}
                  <strong>{sanctuaryRecords.length}</strong> sanctuaries
                </span>
                <span className="kn-results-dot" />
                <span className="kn-results-hub">
                  {orphanages.length > 0
                    ? 'Live directory + verified profiles'
                    : 'Registered home profiles'}
                </span>
              </div>
              <button
                className="kn-reset-btn"
                onClick={handleResetFilters}
                type="button"
              >
                <Icon name="filter_alt_off" />
                Reset filters
              </button>
            </div>

            {isLoading && orphanages.length === 0 ? (
              <p className="kn-status-message" role="status">
                Loading sanctuaries…
              </p>
            ) : loadError && orphanages.length === 0 ? (
              <>
                <p
                  className="kn-status-message"
                  role="status"
                  style={{ marginBottom: '1rem' }}
                >
                  Could not load the directory. Check your connection and try again.
                </p>
                <div
                  className="kn-grid"
                  id="sanctuary-grid"
                  style={
                    viewMode === 'list'
                      ? { gridTemplateColumns: '1fr' }
                      : undefined
                  }
                >
                  {visibleSanctuaries.map((sanctuary) => (
                    <SanctuaryCard key={sanctuary.id} sanctuary={sanctuary} />
                  ))}
                </div>
              </>
            ) : visibleSanctuaries.length > 0 ? (
              <div
                className="kn-grid"
                id="sanctuary-grid"
                style={
                  viewMode === 'list'
                    ? { gridTemplateColumns: '1fr' }
                    : undefined
                }
              >
                {visibleSanctuaries.map((sanctuary) => (
                  <SanctuaryCard key={sanctuary.id} sanctuary={sanctuary} />
                ))}
              </div>
            ) : (
              <p className="kn-status-message" role="status">
                No sanctuaries match your current filters.
              </p>
            )}

            <MapBanner />
            <VerificationSteps />
            <InviteBanner />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
