import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { formatINR } from "./currency";
import {
  getNeedsPage,
  getSuccessfulDonationsByNeed,
  getSuccessfulDonationTotalByNeed,
} from "./api";
import { getNeedFulfillmentLabel, mapApiNeed } from "./needUtils";
import { useAuth } from "./ContextApi/AuthContext";
import "./Need.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
/**
 * KindNest — Browse Needs page
 * React implementation of the supplied Browse Needs design.
 *
 * Requires in your document <head> (or via CSS @import, already included
 * in Need.css):
 *  - Google Font "Plus Jakarta Sans"
 *  - Google "Material Symbols Outlined" icon font
 *
 * Icons are rendered as <span className="material-symbols-outlined">name</span>
 * ligatures, exactly as in the source markup.
 */



const CATEGORY_OPTIONS = [
  { value: "all", label: "All Categories" },
  { value: "Warmth", label: "Infrastructure & Warmth" },
  { value: "Nutrition", label: "Food & Nutrition" },
  { value: "Education", label: "School & Education" },
  { value: "Clothing", label: "Clothing & Apparel" },
  { value: "Infant Care", label: "Infant & Baby Care" },
  { value: "Healthcare", label: "Pediatric & First Aid" },
  { value: "Other", label: "Other Support" },
];

const TYPE_OPTIONS = [
  { value: "all", label: "Fulfillment: Funds & In-Kind Goods" },
  { value: "goods", label: "Physical Goods Deliverable" },
  { value: "funds", label: "Direct Grant Funding" },
];

const REGION_OPTIONS = [
  { value: "all", label: "All Regions" },
  { value: "West", label: "West Coast & Northwest" },
  { value: "South", label: "South & Southwest" },
  { value: "Midwest", label: "Midwest" },
  { value: "Southeast", label: "Southeast" },
  { value: "Other", label: "Other / Not specified" },
];

const SORT_OPTIONS = [
  { value: "urgent", label: "Sort: Most Urgent First" },
  { value: "funded", label: "Sort: Almost Funded" },
  { value: "newest", label: "Sort: Newly Published" },
  { value: "impact", label: "Sort: Largest Impact" },
];

const NEEDS_PAGE_SIZE = 9;

function Header() {
  return <Navbar activeLink="needs" />;
}

function HeroSection() {
  return (
    <div className="needs-hero">
      <div className="needs-hero__glow needs-hero__glow--a" aria-hidden="true" />
      <div className="needs-hero__glow needs-hero__glow--b" aria-hidden="true" />
      <div className="needs-hero__row">
        <div className="needs-hero__copy">
          <div className="needs-eyebrow">
            <span className="needs-eyebrow__dot" />
            Direct Child Well-Being Network
          </div>
          <h1 className="needs-hero__title">Explore Community Needs</h1>
          <p className="needs-hero__subtitle">
            Support vetted children's homes through verified monetary micro-grants or
            essential in-kind physical supplies delivered with transparent tracking.
          </p>
        </div>
        <div className="needs-trust-strip">
          <div className="needs-trust-strip__item">
            <div className="needs-trust-strip__icon needs-trust-strip__icon--tertiary">
              <span className="material-symbols-outlined">verified</span>
            </div>
            <div>
              <div className="needs-trust-strip__value">Homes</div>
              <div className="needs-trust-strip__label">Community directory</div>
            </div>
          </div>
          <div className="needs-trust-strip__divider" />
          <div className="needs-trust-strip__item">
            <div className="needs-trust-strip__icon needs-trust-strip__icon--secondary">
              <span className="material-symbols-outlined">local_shipping</span>
            </div>
            <div>
              <div className="needs-trust-strip__value">Direct</div>
              <div className="needs-trust-strip__label">Care Delivery</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterBar({
  search,
  setSearch,
  sort,
  setSort,
  category,
  setCategory,
  type,
  setType,
  region,
  setRegion,
  urgency,
  setUrgency,
  onReset,
  resultsCount,
  totalCount,
  pageCount,
}) {
  const urgencyPills = [
    { value: "all", label: "All Needs" },
    { value: "critical", label: "Critical (24-48h)" },
    { value: "high", label: "High Priority" },
  ];

  return (
    <div className="needs-filterbar">
      <div className="needs-filterbar__search-row">
        <div className="needs-search">
          <span className="material-symbols-outlined needs-search__icon">search</span>
          <input
            className="needs-search__input"
            aria-label="Search community needs"
            placeholder="Search by home name, city, needed supplies, or medical items..."
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="needs-filterbar__search-actions">
          <div className="needs-select needs-select--wide">
            <select aria-label="Sort needs" value={sort} onChange={(e) => setSort(e.target.value)}>
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <span className="material-symbols-outlined needs-select__chevron">expand_more</span>
          </div>
          <button className="needs-btn needs-btn--reset" type="button" onClick={onReset}>
            <span className="material-symbols-outlined">restart_alt</span>
            Reset
          </button>
        </div>
      </div>

      <div className="needs-filterbar__pills-row">
        <span className="needs-filterbar__label">Filter By:</span>

        <div className="needs-pill-group">
          {urgencyPills.map((pill) => (
            <button
              key={pill.value}
              type="button"
              className={
                "needs-pill" + (urgency === pill.value ? " needs-pill--active" : "")
              }
              onClick={() => setUrgency(pill.value)}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <div className="needs-select needs-select--pill needs-select--category">
          <select aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <span className="material-symbols-outlined needs-select__chevron needs-select__chevron--sm">tune</span>
        </div>

        <div className="needs-select needs-select--pill needs-select--type">
          <select aria-label="Filter by fulfillment type" value={type} onChange={(e) => setType(e.target.value)}>
            {TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <span className="material-symbols-outlined needs-select__chevron needs-select__chevron--sm">inventory_2</span>
        </div>

        <div className="needs-select needs-select--pill needs-select--region">
          <select aria-label="Filter by region" value={region} onChange={(e) => setRegion(e.target.value)}>
            {REGION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <span className="material-symbols-outlined needs-select__chevron needs-select__chevron--sm">location_on</span>
        </div>

        <div className="needs-filterbar__count">
          <strong>{resultsCount}</strong> matches among {pageCount} on this page ·{" "}
          {totalCount} total active requests
        </div>
      </div>
    </div>
  );
}

function badgeClass(variant) {
  switch (variant) {
    case "urgent":
      return "needs-card__badge needs-card__badge--urgent";
    case "primary-container":
      return "needs-card__badge needs-card__badge--primary-container";
    case "surface":
      return "needs-card__badge needs-card__badge--surface";
    case "secondary":
      return "needs-card__badge needs-card__badge--secondary";
    default:
      return "needs-card__badge";
  }
}

function NeedCard({ need }) {
  const donorCount = need.donors ?? "Not reported";

  return (
    <Link
      className="needs-card"
      to={`/needs/${need.id}`}
      state={{ need }}
      aria-label={`View ${need.title}${need.name ? ` for ${need.name}` : ""}`}
    >
      <div>
        <div className="needs-card__image-wrap">
          {need.image ? (
            <img className="needs-card__image" src={need.image} alt={need.title} />
          ) : (
            <div className="needs-card__image-placeholder" aria-hidden="true">
              <span className="material-symbols-outlined">volunteer_activism</span>
            </div>
          )}
          <div className="needs-card__image-scrim" />
          <div className="needs-card__badges">
            <span className={badgeClass(need.badge.variant)}>
              <span className="material-symbols-outlined">{need.badge.icon}</span>
              {need.badge.label}
            </span>
            <span className="needs-card__verified">
              <span className="material-symbols-outlined">verified</span>
              Verified Home
            </span>
          </div>
          <div className="needs-card__image-meta">
            <span className="needs-card__category-chip">
              {need.categoryLabel}
            </span>
            <span className="needs-card__type-chip">
              {getNeedFulfillmentLabel(need)}
            </span>
          </div>
        </div>

        <div className="needs-card__body">
          {need.name && <h2 className="needs-card__name">{need.name}</h2>}
          <p className="needs-card__title">{need.title}</p>
          {need.location && (
            <p className="needs-card__address">
              <span className="material-symbols-outlined" aria-hidden="true">
                location_on
              </span>
              {need.location}
            </p>
          )}
          <p className="needs-card__description">{need.description}</p>

          <div className="needs-card__metric">
            <div className="needs-card__metric-item">
              <span className="material-symbols-outlined">{need.metric.icon}</span>
              <span>
                <strong>{need.metric.value}</strong> {need.metric.label}
              </span>
            </div>
            <div className="needs-card__metric-divider" />
            <div className="needs-card__metric-item">
              <span
                className={
                  "material-symbols-outlined" +
                  (need.donorIconColor === "primary" ? " needs-icon--primary" : "")
                }
              >
                {need.donorIcon}
              </span>
              <span className="needs-card__metric-muted">
                {donorCount === "Not reported"
                  ? "Donor count not reported"
                  : `${donorCount} Donors`}
              </span>
            </div>
          </div>

          <div className="needs-card__progress">
            <div className="needs-card__progress-row">
              <span className="needs-card__raised">{formatINR(need.raised)} raised</span>
              <span className="needs-card__goal">
                {formatINR(need.goal)} goal &bull;{" "}
                <strong className={"needs-percent--" + need.percentColor}>{need.percent}%</strong>
              </span>
            </div>
            <div className="needs-card__progress-track">
              <div
                className={"needs-card__progress-fill needs-card__progress-fill--" + need.barVariant}
                style={{
                  width: `${need.raised > 0 ? Math.max(need.percent, 2) : 0}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="needs-card__footer">
        <span className="needs-btn needs-btn--primary needs-btn--donate-card">
          <span>Donate Now</span>
          <span className="material-symbols-outlined">arrow_forward</span>
        </span>
        <span className="needs-card__action-btn" title={need.actionTitle}>
          <span className="material-symbols-outlined">{need.actionIcon}</span>
        </span>
      </div>
    </Link>
  );
}

function EmptyState({ onReset }) {
  return (
    <div className="needs-empty">
      <span className="material-symbols-outlined needs-empty__icon">search_off</span>
      <h3 className="needs-empty__title">No matching verified needs found</h3>
      <p className="needs-empty__copy">
        Try another page or adjust your search terms and filters to find other
        community requests.
      </p>
      <button className="needs-btn needs-btn--primary" type="button" onClick={onReset}>
        Reset Search Filters
      </button>
    </div>
  );
}

function Pagination({
  visibleCount,
  totalCount,
  pageCount,
  page,
  totalPages,
  pageSize,
  onPageChange,
}) {
  const pageWindowSize = 5;
  const startPage = Math.max(
    0,
    Math.min(
      page - Math.floor(pageWindowSize / 2),
      totalPages - pageWindowSize
    )
  );
  const pages = Array.from(
    { length: Math.min(pageWindowSize, totalPages) },
    (_, index) => startPage + index
  );
  const rangeStart = totalCount > 0 && pageCount > 0 ? page * pageSize + 1 : 0;
  const rangeEnd = Math.min(totalCount, page * pageSize + pageCount);

  return (
    <div className="needs-pagination">
      <div className="needs-pagination__note">
        <span className="material-symbols-outlined">security</span>
        <span>
          Showing <strong>{rangeStart}–{rangeEnd}</strong> of{" "}
          <strong>{totalCount}</strong> requests · <strong>{visibleCount}</strong>{" "}
          matches on this page · Page <strong>{totalPages ? page + 1 : 0}</strong>{" "}
          of <strong>{totalPages}</strong>
        </span>
      </div>
      <nav className="needs-pagination__buttons" aria-label="Community needs pages">
        <button
          className={`needs-page-btn${page === 0 || totalPages === 0 ? " needs-page-btn--disabled" : ""}`}
          type="button"
          aria-label="Previous page"
          disabled={page === 0 || totalPages === 0}
          onClick={() => onPageChange(page - 1)}
        >
          <span className="material-symbols-outlined" aria-hidden="true">chevron_left</span>
        </button>
        {startPage > 0 && (
          <>
            <button
              className="needs-page-btn"
              type="button"
              aria-label="Page 1"
              onClick={() => onPageChange(0)}
            >
              1
            </button>
            {startPage > 1 && <span className="needs-pagination__ellipsis">…</span>}
          </>
        )}
        {pages.map((pageNumber) => (
          <button
            key={pageNumber}
            className={`needs-page-btn${pageNumber === page ? " needs-page-btn--active" : ""}`}
            type="button"
            aria-label={`Page ${pageNumber + 1}`}
            aria-current={pageNumber === page ? "page" : undefined}
            onClick={() => onPageChange(pageNumber)}
          >
            {pageNumber + 1}
          </button>
        ))}
        {startPage + pages.length < totalPages && (
          <>
            {startPage + pages.length < totalPages - 1 && (
              <span className="needs-pagination__ellipsis">…</span>
            )}
            <button
              className="needs-page-btn"
              type="button"
              aria-label={`Page ${totalPages}`}
              onClick={() => onPageChange(totalPages - 1)}
            >
              {totalPages}
            </button>
          </>
        )}
        <button
          className={`needs-page-btn${page >= totalPages - 1 || totalPages === 0 ? " needs-page-btn--disabled" : ""}`}
          type="button"
          aria-label="Next page"
          disabled={page >= totalPages - 1 || totalPages === 0}
          onClick={() => onPageChange(page + 1)}
        >
          <span className="material-symbols-outlined" aria-hidden="true">chevron_right</span>
        </button>
      </nav>
    </div>
  );
}

function AssuranceBanner() {
  return (
    <div className="needs-assurance">
      <div className="needs-assurance__left">
        <div className="needs-assurance__icon">
          <span className="material-symbols-outlined">policy</span>
        </div>
        <div>
          <h4 className="needs-assurance__title">Review each request before you contribute</h4>
          <p className="needs-assurance__copy">
            Check the information and available updates provided with each need. Tax treatment depends on your location and the organisation receiving a contribution.
          </p>
        </div>
      </div>
      <Link className="needs-assurance__link" to="/how-it-works">
        <span>How it works</span>
        <span className="material-symbols-outlined">arrow_outward</span>
      </Link>
    </div>
  );
}

export default function KindNestBrowseNeeds() {
  const { accessToken } = useAuth();
  const [needs, setNeeds] = useState([]);
  const [page, setPage] = useState(0);
  const [pageInfo, setPageInfo] = useState({
    number: 0,
    size: NEEDS_PAGE_SIZE,
    totalElements: 0,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("urgent");
  const [category, setCategory] = useState("all");
  const [type, setType] = useState("all");
  const [region, setRegion] = useState("all");
  const [urgency, setUrgency] = useState("all");

  useEffect(() => {
    const controller = new AbortController();

    async function loadNeeds() {
      setIsLoading(true);
      setLoadError("");

      try {
        const apiPage = await getNeedsPage({
          page,
          size: NEEDS_PAGE_SIZE,
          signal: controller.signal,
        });
        const mappedNeeds = apiPage.content.map(mapApiNeed);
        setNeeds(mappedNeeds);
        setPageInfo(apiPage);

        const fundingUpdates = await Promise.allSettled(
          mappedNeeds.map(async (need) => {
            const [totalRes, donationsRes] = await Promise.allSettled([
              getSuccessfulDonationTotalByNeed(need.id, {
                signal: controller.signal,
                accessToken,
              }),
              getSuccessfulDonationsByNeed(
                need.id,
                accessToken,
                controller.signal
              ),
            ]);

            const total =
              totalRes.status === "fulfilled" ? totalRes.value : null;
            const donations =
              donationsRes.status === "fulfilled" ? donationsRes.value : null;

            const raisedFromDonations = Array.isArray(donations)
              ? donations.reduce(
                  (sum, d) => sum + (Number(d?.amount) || 0),
                  0
                )
              : null;

            const raised =
              total !== null && (total > 0 || raisedFromDonations === null)
                ? total
                : raisedFromDonations ?? need.raised;

            const donors = Array.isArray(donations)
              ? donations.length
              : need.donors;

            const percent =
              need.goal > 0
                ? Math.min(100, Math.max(0, Math.round((raised / need.goal) * 100)))
                : 0;

            return { id: need.id, raised, donors, percent };
          })
        );

        if (!controller.signal.aborted) {
          const updatesById = new Map();
          fundingUpdates.forEach((entry) => {
            if (entry.status === "fulfilled") {
              updatesById.set(entry.value.id, entry.value);
            }
          });
          setNeeds((current) =>
            current.map((need) => {
              const update = updatesById.get(need.id);
              return update ? { ...need, ...update } : need;
            })
          );
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Could not load community needs. Please try again."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadNeeds();
    return () => controller.abort();
  }, [page, reloadKey, accessToken]);

  const filtered = useMemo(() => {
    const query = search.toLowerCase().trim();
    return needs.filter((need) => {
      const haystack =
        `${need.name} ${need.title} ${need.description} ${need.location} ${need.categoryLabel}`.toLowerCase();
      const matchesQuery = !query || haystack.includes(query);
      const matchesUrgency = urgency === "all" || need.urgency === urgency;
      const matchesCategory = category === "all" || need.category === category;
      const matchesRegion = region === "all" || need.region === region;
      const matchesType = type === "all" || need.fulfillment === type;
      return matchesQuery && matchesUrgency && matchesCategory && matchesRegion && matchesType;
    });
  }, [needs, search, urgency, category, type, region]);

  function resetAll() {
    setPage(0);
    setSearch("");
    setSort("urgent");
    setCategory("all");
    setType("all");
    setRegion("all");
    setUrgency("all");
  }

  function retryLoading() {
    setReloadKey((key) => key + 1);
  }

  return (
    <div className="needs-page">
      <Header />
      <main className="needs-main">
        <div className="needs-container">
          <HeroSection />

          <FilterBar
            search={search}
            setSearch={(value) => {
              setPage(0);
              setSearch(value);
            }}
            sort={sort}
            setSort={(value) => {
              setPage(0);
              setSort(value);
            }}
            category={category}
            setCategory={(value) => {
              setPage(0);
              setCategory(value);
            }}
            type={type}
            setType={(value) => {
              setPage(0);
              setType(value);
            }}
            region={region}
            setRegion={(value) => {
              setPage(0);
              setRegion(value);
            }}
            urgency={urgency}
            setUrgency={(value) => {
              setPage(0);
              setUrgency(value);
            }}
            onReset={resetAll}
            resultsCount={filtered.length}
            totalCount={pageInfo.totalElements}
            pageCount={needs.length}
          />

          {isLoading ? (
            <div className="needs-empty" role="status">
              <span className="material-symbols-outlined needs-empty__icon">progress_activity</span>
              <h3 className="needs-empty__title">Loading community needs</h3>
              <p className="needs-empty__copy">Getting the latest requests from KindNest.</p>
            </div>
          ) : loadError ? (
            <div className="needs-empty" role="alert">
              <span className="material-symbols-outlined needs-empty__icon">cloud_off</span>
              <h3 className="needs-empty__title">Could not load community needs</h3>
              <p className="needs-empty__copy">{loadError}</p>
              <button
                className="needs-btn needs-btn--primary"
                type="button"
                onClick={retryLoading}
              >
                Try again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState onReset={resetAll} />
          ) : (
            <div className="needs-grid">
              {filtered.map((need) => (
                <NeedCard key={need.id} need={need} />
              ))}
            </div>
          )}

          {!isLoading && !loadError && (
            <Pagination
              visibleCount={filtered.length}
              totalCount={pageInfo.totalElements}
              pageCount={needs.length}
              page={page}
              totalPages={pageInfo.totalPages}
              pageSize={pageInfo.size}
              onPageChange={setPage}
            />
          )}
          <AssuranceBanner />
        </div>
      </main>
      <Footer />
    </div>
  );
}
