import { useEffect, useState } from "react";
import "./Sanctuaryprofile.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "./ContextApi/AuthContext";
import {
  getFacilitiesByRegistrationId,
  getNeedsByOrphanageId,
  getOrphanageById,
  getOrphanageProfile,
  hasOrphanageProfileData,
  isDonationDemoMode,
  isDonationTestMode,
  startDonationCheckout,
} from "./api";
import { mapApiNeed } from "./needUtils";
import { formatINR } from "./currency";
/* ==========================================================================
   Static data
   ========================================================================== */

const IMG = {
  logo: "https://lh3.googleusercontent.com/aida-public/AB6AXuDkbGF7VE-kyBRbYOPd5DFYG3cQ-1MwqeWAc8f3kk1FSfaXdIHBsGhcUYB33XA9SwOsP-bS9CCDim4JN61CGMVGKrEnEGLOazC7jG_OOpuzeFlfEy1vPkjExz07T-m6w74iO9EgH3yP0qyHseMTU-iRcXtURze-ii298gLdU2iEFX3wYnXPmV3bFnR0MnmrYnModuj2CenrOFmuGBhAXVTAiVxekr-EPJJIw97zgNgrCUPK32H5D7h3",
  avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuCnlgsNk2EiiWVpfe82q5X02iGU0fBxXz9Fb9B8F38a4H-jcSVpAHrVf5uDIV1Q46JvICvzwuhpSxPu8vA-NFV-TivbkbrfAP8IYDrGwtDrJODJRgLVNFB6XLIKoHZiL44L1l3YcyP50d5In_3Ozi_EMq6XKqJ65FAM_YXo9atLkeQy6sLW1TLzQ-ojDAM1DlXC2MwwVTB0EuPzXbPXOMz7srgCneIAcme-wukr_8uMb_GFwxb83rMK",
  cover: "https://lh3.googleusercontent.com/aida-public/AB6AXuAmyU0EbK5QGYzyNUQiSiMbP5AiN3BfDP6S5-Z69CMaIAEleON-aG_R4h73AuXmD-ZKw9dKZZB0qLAmbIBk8CUjH4Mhs9T31qRGYwhwVDKD4YjKlLxQDVCxuf6hV4dxWi2MkYHmGtlfopYgpl180F21wV3AvPM1IgpZMipruOXCVivSXZinwrx6fABAUGlzxk01_EeyUsie2aZ-zKzKhrXCyS5uz5Ud1Nk0kidvMaW-qTlMbqtCDT7P",
  crest: "https://lh3.googleusercontent.com/aida-public/AB6AXuA_ZIBgOITlEz7HgB-q0nX2EEu1OPcJyTisVyDWnuGPuCoud6VO2FXIkKVMjgNqOnERWt8cNxDuBbuSuTArf4DsteccuFA2CDiP51tnKQkg1HRaWpnYcvt_RylccuG68Z1qMoCsYma1glFZ5OZe5aXfGd97JkITSoKyBPDwOm0XrPZ7Ww38QGPaja5cCHDc7n4YA92FNMNVgu-wjKqdM_X09InG3I1xssL3Og_aasYAVDbXSUZstm5I",
  director: "https://lh3.googleusercontent.com/aida-public/AB6AXuDS86EN96FGZEyfcett1pYFnCVVN7Wa96gZihmD3KE3iMOYhCtxTHXudbPbUHZYkhgiuQRu1L8Uop1Rak-0aK_ZdB-jarNpZv-MFvvOP_3fPWHclpBf0CArOzCRRgOlhMtdt82jKScMheSnnIByGYflXHPMZj5qxxz_rlzL4mkmzqI5tWTql27L-f0xKReFJUgc9u_WB7-xK_Tn-MRQqE-nEe72lSPBxXri7HaYBdvLLdptFoqqOpSh",
  needBedding: "https://lh3.googleusercontent.com/aida-public/AB6AXuAk53dbPScoggjz2KTfuYY8Hyi4_FkXZfAtMVx01glCi196QrgeO-JRCpDuP2YM16rjxAOY9uQ8qEQ-78xd88bKQthstpBSqNW1Wo-YiT3xaHlaWdSIeqToUAXY_IU2-xvBKNQci72aV1PxHQC6CJZTExWCFP3fj10xERF50g8Pfi0-zseByRteWP_H0ouowOchvCcr6_rdfJgilSdXRnKF5hRNHtppHHpUVGcGIbWemX38FXxiKgXY",
  needLaptops: "https://lh3.googleusercontent.com/aida-public/AB6AXuApeBIqEVoJpTLlKDyfJFqeMwovptN6GeaSWvRODz3eaDER_v-P2LNHCkRA8u4xMOaO4BppdBM545pZH7wejWMtJ5z9XFN8PE2Cz7P_4Ei96GdhUmrV0XsLTkhcJsBORoQNCyFYmSrKRIUYbAySClQDLfXEC6FES5ru3c6WaZQwMqLNkGO4QPMpJe9gYcRegOaRZ3AwAjyNLJU6qubDV6pfX-Z8uMckN1IGLwFMi_vL_HTHZCHcT7gW",
  needFormula: "https://lh3.googleusercontent.com/aida-public/AB6AXuAtkA17CHjU2v0ICeuLyfYoim0I95SyLwaoM0gIA2btJgS42UNCIqEym4qz1wX11qxKmP4bWxiOlqSlCQz7ehXH9gb8ibUWwN_u91nHO2SVIZ65kMYA3Wn49LX6z6J29AAHQNyC0pkppc4TN09sn0kfu89H2qVb-cCvBm8qOFuiU-YSSq1J87MKXcND46KFwkKewA9fye7G6jh-9OpAHCu0lVJCqMx_PoTu2ci4QQZQFCN6PGChYxr0",
  deliveryBooks: "https://lh3.googleusercontent.com/aida-public/AB6AXuAIHI5sIE2ZXe5Ehv-H91gcRBT9-YyB8Z_ViBnZmg_h9vpvjl-0RdNdipzhNLOde1Dsge64jRPSAXtM06xgvN9V6Qnu8mzn9nTGPzJ52Jd7UrJnaGDzTbG5iFOlC-GFYgNxrkDmC6rMLAPneXyhyBhYuMjsyGmPOq1_ZdsHvsAXKw-Nh48MpTOtcAMoSBlocpHrrctwBLOUFkNfeHIG2mJkt2Ptc485qYIoBZO1U-TDvmhA5TrgiXgq",
  deliveryFood: "https://lh3.googleusercontent.com/aida-public/AB6AXuDhfd4eRiV48NwgrDC8Xa-sQnl5AdMCRJ8KGr7kd8PJHsZ7LESBzSDYhX1KogWAPP3LeQQdMvjH_AvXHbtxZbLCz9gv4VWtegpAqGSmpm3I6Xu3xTfm1fiPMhFRu1uQUixhcZiHKRn_o3OdJS802D8pcu_yFrn79qKDK5K7hGmX5rfgo3K3qUrUKmRMk_StpzyHo7NQJmNtzgIK06NgxoyR-z0RNyf3MbI09_fDS4EctOVWaJ4qWZLI",
  deliveryGarden: "https://lh3.googleusercontent.com/aida-public/AB6AXuA_phw0_FcYr1N1GrD8lrnC54ZwP8als8edbfZsCpMkf0UQvfeIND5sVVzAnpZa7ePsXuetGS5PqazNdSdHk7Umk_NF2WxWgPTmufL5XZ287x09QM59HShbG8J-ZKaJmWJIjXm9vLOP3g5PWuoyssZ1lNXEDF4eVtKqTPfmfgjwrkhFneog6ypBjEN4oN8tCYkcQXyKvaH1uRUmRNX9PXtEGloy0UkM-tyioCz8QhGuocECT9OyM0MY",
  spaceHearth: "https://lh3.googleusercontent.com/aida-public/AB6AXuBqLWM3eugVcnFKTgsCjVKYcDZqrD7p6Ci7CfyC4xkA5pNhwPZfux8y7z3oinW_PgvZUMutfU7Zb1U9YG3Hh8tI1NbZpUHbklgkJQd5Q0f97wB5sIyJv7fICdIPghpL7MLLlddcqE7an2T8sdsAlb0mJ8Uwh-syadkYIb3_Oo1k8Rl9CP8g-KFuKigtBIPVa4H_ZN0joI_gz9AR8fkyb52mDqV1NV-xXYSD_9KL1h_X2w-6_NTVt7n5",
  spaceSensory: "https://lh3.googleusercontent.com/aida-public/AB6AXuAqTJfi8FSCMgIrWWsu7lHxS1OacR8E1E9OxJ-lf8Lo8oh5hpyY7M8XYOM80-bjoYAyazrwmT9H5p2PMYiacjHhLssXrtbZYIu2AhpzjkKVi6SfnUllSv4zGF1DRIvAjxX4lTx2540-kC_TneT5wrE2S5SO-vQlXFFuqGUCTQ4KMdeVsSgAu5-UdYJwrVKWYshrWqf6A0spewAghWi2EP3UOX7QWJFYXx1oXTlIH7cnlABU9JsCvmCj",
  spaceYard: "https://lh3.googleusercontent.com/aida-public/AB6AXuAWmifNdv220JcALfnLV_uX3bJRWX9nMTGHRPAqRzQYUfJ497fwU6m6e-vVU6HNqqnVJV0dJOMsV8vR9MNeKVGaxIBIEH80WHuoNbvSAzybv1FXbyMsiejjbqNNJeQ4ixx0K06OqS7l0pfhwq1PxT41fQZJ-LkELyHD1iGIyX6REhCscPjooU_Zl0n5KoJ8n4K8hOPDOlsVEMyBDSYNBSCvnirgv18UJlad2n3b8Ac6iouH50ztdBgu",
};

const STATS = [
  { label: "Residents", icon: "groups", iconTone: "c-secondary", value: "48 Children", sub: "Ages 2 to 17 in residence" },
  { label: "Direct Aid", icon: "payments", iconTone: "c-primary", value: "₹1,42,800", sub: "Total vetted support received" },
  { label: "Campaigns", icon: "check_circle", iconTone: "c-tertiary", value: "34 Finished", sub: "100% item supply fulfilled" },
  {
    label: "Transparency",
    icon: "receipt_long",
    iconTone: "c-secondary",
    value: "100%",
    valueTone: "c-secondary",
    suffix: "Proof Rate",
    sub: "34/34 visual courier verifications",
  },
];

const TABS = [
  { id: "overview", target: "overview", label: "Overview & Story" },
  { id: "active-needs", target: "active-needs-section", label: "Active Needs", count: "3", countTone: "primary" },
  { id: "deliveries", target: "deliveries", label: "Past Deliveries & Impact", count: "31", countTone: "plain" },
  { id: "facility", target: "facility", label: "Facility & Team" },
  { id: "audits", target: "audits", label: "Financial Audits & DFPS" },
];

const PILLARS = [
  {
    icon: "family_star",
    tone: "c-secondary",
    title: "Sibling Unity First",
    text: "Dedicated multi-bed quarters ensuring biological brothers and sisters remain under one roof.",
  },
  {
    icon: "psychology",
    tone: "c-primary",
    title: "TBRI® Trauma Care",
    text: "Trust-Based Relational Intervention delivered daily by licensed pediatric psychologists.",
  },
  {
    icon: "school",
    tone: "c-tertiary",
    title: "100% Academic Support",
    text: "Evening certified tutoring in partnership with Austin Independent School District.",
  },
];

const NEEDS = [
  {
    id: "bedding",
    tone: "primary",
    tag: "Urgent Season",
    deadline: "Ends in 4 days",
    img: IMG.needBedding,
    title: "Winter Thermal Bedding Sets",
    desc: "48 heavy-grade twin quilts and insulated hypoallergenic bed sheets for colder hill country nights.",
    raised: "₹3,936",
    pct: 82,
    goal: "₹4,800",
    remaining: "₹864",
    cta: "Fulfill Need (₹25+)",
    btnTone: "primary",
    donationNeedId: import.meta.env.VITE_DONATION_NEED_ID_BEDDING || "",
  },
  {
    id: "laptops",
    tone: "secondary",
    tag: "Education",
    deadline: "Ends in 12 days",
    img: IMG.needLaptops,
    title: "STEM Laptops & Robotics",
    desc: "8 refurbished Dell Latitude laptops with keyboard protectors for middle & high school coding homework.",
    raised: "₹4,488",
    pct: 68,
    goal: "₹6,600",
    remaining: "₹2,112",
    cta: "Fulfill Need (₹50+)",
    btnTone: "secondary",
    donationNeedId: import.meta.env.VITE_DONATION_NEED_ID_LAPTOPS || "",
  },
  {
    id: "formula",
    tone: "tertiary",
    tag: "Toddler Care",
    deadline: "Almost Funded",
    img: IMG.needFormula,
    title: "Toddler Nutrition & Formula",
    desc: "Monthly supply of organic hypoallergenic infant formulas and calcium fruit blends for ages 2–4.",
    raised: "₹1,958",
    pct: 89,
    goal: "₹2,200",
    remaining: "₹242",
    cta: "Fulfill Need (₹15+)",
    btnTone: "primary",
    donationNeedId: import.meta.env.VITE_DONATION_NEED_ID_FORMULA || "",
  },
];

const DELIVERIES = [
  {
    id: "KN-TX-9801",
    date: "Nov 18, 2024",
    img: IMG.deliveryBooks,
    vendorLabel: "Courier: LoneStar Medical & Book Express",
    title: "320 Library Books & Sensory Reading Pods Arrived",
    text: "Delivered directly to the main sanctuary study annex. Children from the Oak and Cedar houses assisted in shelving bilingual titles and cozy modular floor beanbags.",
    signedBy: "Brenda Morrison (Sanctuary Care Lead)",
  },
  {
    id: "KN-TX-9742",
    date: "Nov 04, 2024",
    img: IMG.deliveryFood,
    vendorLabel: "Supplier: Central Texas Farm Union",
    title: "Whole-Food Nutrition Delivery: 650 lbs Fresh Produce",
    text: "Weekly farm-to-table shipment supporting seasonal dietary menus curated by licensed pediatric nutritionists for 48 resident youths.",
    signedBy: "Chef Marco Ortiz (Nutrition Director)",
  },
  {
    id: "KN-TX-9689",
    date: "Oct 21, 2024",
    img: IMG.deliveryGarden,
    vendorLabel: "Delivered: Austin Lumber & Soil",
    title: "Horticultural Therapy Garden Bed Installation",
    text: "Six cedar raised beds, organic compost, and child-safe starter gardening sets deployed for trauma therapeutic sensory exercises.",
    signedBy: "Evelyn Vasquez (Activities Coordinator)",
  },
];

const SPACES = [
  { img: IMG.spaceHearth, title: "The Hearth Living Room", text: "Communal evening storytelling and sibling gathering space." },
  { img: IMG.spaceSensory, title: "Sensory Calm Annex", text: "De-escalation and quiet reflective space monitored by therapists." },
  { img: IMG.spaceYard, title: "Outdoor Adventure Yard", text: "Fenced 2-acre outdoor athletic and play environment." },
];

const PRESETS = [25, 50, 100, 250];

const CREDENTIALS = [
  {
    title: "DFPS Childcare License",
    badge: { label: "Active & Good Standing", tone: "tertiary" },
    text: "Texas Dept. of Family and Protective Services License #TX-DFPS-90214. Annual renewal completed September 2024.",
  },
  {
    title: "501(c)(3) EIN Verification",
    mono: "74-2983110",
    text: "Registered Austin non-profit public charity in full compliance with US Internal Revenue Service.",
  },
  {
    title: "2023–2024 Financial Audit",
    badge: { label: "Grade A+ (Clean)", tone: "secondary" },
    text: "Independent audit conducted by Weaver & Tidwell LLP. 91.4% program spend ratio.",
  },
];

const DISCLOSURES = [
  { icon: "picture_as_pdf", tone: "c-primary", name: "2023 Form 990 Public Return.pdf" },
  { icon: "verified", tone: "c-secondary", name: "State Childcare Inspection 2024.pdf" },
];

/* ==========================================================================
   Small helpers
   ========================================================================== */

function Icon({ name, size, filled = false, className = "" }) {
  return (
    <span
      className={`material-symbols-outlined ${filled ? "icon--filled" : ""} ${className}`.trim()}
      style={size ? { fontSize: size } : undefined}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}

function scrollToId(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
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
//             <img className="brand__logo" src={IMG.logo} alt="KindNest Brand Logo" />
//             <span className="t-headline-sm c-on-surface tracking-tight">KindNest</span>
//           </a>
//           <nav className="nav">
//             {NAV_LINKS.map((l) => (
//               <a
//                 key={l.path}
//                 href="#"
//                 className={`nav__link t-label-md ${l.active ? "nav__link--active" : ""}`}
//                 aria-current={l.active ? "page" : undefined}
//               >
//                 {l.label}
//               </a>
//             ))}
//           </nav>
//         </div>

//         <div className="header__right">
//           <div className="header__search">
//             <Icon name="search" />
//             <input
//               className="header__search-input"
//               type="text"
//               placeholder="Search verified items, homes..."
//             />
//           </div>
//           <button className="icon-btn icon-btn--mobile-only" type="button" aria-label="Search">
//             <Icon name="search" size={22} />
//           </button>
//           <button className="icon-btn" type="button" aria-label="Notifications">
//             <Icon name="notifications" size={22} />
//             <span className="icon-btn__dot" />
//           </button>
//           <a className="donate-btn t-label-md" href="#">Donate Now</a>
//           <a className="header__profile" href="#">
//             <img className="avatar" src={IMG.avatar} alt="Profile" />
//           </a>
//         </div>
//       </div>
//     </header>
//   );
// }

/* ==========================================================================
   Hero
   ========================================================================== */

function Hero({ profile }) {
  const [saved, setSaved] = useState(false);
  const navigate = useNavigate();
  const name =
    profile?.officialLegalName || profile?.organizationName || "Grace Children's Sanctuary";
  const location =
    profile?.physicalFacilityAddress || profile?.facilityAddress || "Austin, Texas (Travis County)";
  const capacity =
    profile?.licensedChildCapacity ?? profile?.licensedCapacity ?? 54;
  const registrationNumber = profile?.registrationNumber || "TX-DFPS-90214";
  const coverImage = profile?.publicProfileImageUrl || IMG.cover;
  const orphanageId = profile?.id || profile?.orphanageId || profile?.registrationId;

  return (
    <div className="hero">
      <div className="hero__cover">
        <img className="hero__cover-img" src={coverImage} alt={`${name} facility`} />
        <div className="hero__cover-fade" />
        <div className="hero__stamp">
          <Icon name="verified" size={18} filled className="c-tertiary" />
          <span className="t-label-sm c-on-surface">State Audited Partner • 2024 Grade A+</span>
        </div>
      </div>

      <div className="hero__wrap">
        <div className="hero__card">
          <div className="hero__identity">
            <div className="hero__logo">
              <img src={profile?.publicSealImageUrl || IMG.crest} alt={`${name} seal`} />
              <span className="hero__logo-check">
                <Icon name="check" />
              </span>
            </div>

            <div className="hero__info">
              <div className="hero__verified">
                <Icon name="shield_person" filled />
                <span className="t-label-sm">
                  Verified Level 1 Partner — Oct 14, 2023 • Annual Audit Passed
                </span>
              </div>

              <div className="hero__title-row">
                <h1 className="t-headline-lg c-on-surface tracking-tight">{name}</h1>
                <span className="chip chip--secondary t-label-sm">License #{registrationNumber}</span>
              </div>

              <div className="hero__facts t-body-sm">
                <span className="hero__fact">
                  <Icon name="location_on" className="c-primary" />
                  {location}
                </span>
                <span className="hero__fact">
                  <Icon name="family_restroom" className="c-secondary" />
                  Capacity: {capacity} Children
                </span>
                <span className="hero__fact">
                  <Icon name="lock_reset" className="c-tertiary" />
                  Zero Administrative Deductions
                </span>
              </div>
            </div>
          </div>

          <div className="hero__actions">
            <button
              type="button"
              className="btn btn--primary btn--shadow btn--hero t-label-md"
              onClick={() => scrollToId("active-needs-section")}
            >
              <Icon name="volunteer_activism" size={18} />
              <span>Donate to This Shelter</span>
            </button>
            <button
              type="button"
              className="btn btn--soft btn--hero-soft t-label-md"
              onClick={() =>
                navigate("/donor-messages/conversation", {
                  state: {
                    messageRole: "DONOR",
                    orphanageId: orphanageId || import.meta.env.VITE_GRACE_SANCTUARY_ID,
                    orphanageName: name,
                  },
                })
              }
            >
              <Icon name="mail" size={18} />
              <span>To Talk</span>
            </button>
            <button
              type="button"
              className="btn btn--soft btn--square"
              title="Bookmark Sanctuary"
              aria-pressed={saved}
              onClick={() => setSaved((s) => !s)}
            >
              <Icon name={saved ? "bookmark" : "bookmark_border"} filled={saved} />
            </button>
          </div>
        </div>

        <div className="stats">
          {STATS.map((s) => (
            <div className="stat" key={s.label}>
              <div className="stat__head">
                <span className="t-label-sm is-upper tracking-wider">{s.label}</span>
                <Icon name={s.icon} className={s.iconTone} />
              </div>
              {s.suffix ? (
                <div className="stat__value-row">
                  <p className={`t-headline-md is-bold ${s.valueTone}`}>{s.value}</p>
                  <span className="t-label-sm c-tertiary is-bold">{s.suffix}</span>
                </div>
              ) : (
                <p className="t-headline-md c-on-surface">{s.value}</p>
              )}
              <p className="stat__sub t-body-sm">{s.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   Sticky tab bar
   ========================================================================== */

function TabBar({ active, onSelect }) {
  return (
    <div className="tabbar">
      <div className="container">
        <div className="tabbar__row">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`tab t-label-md ${active === t.id ? "tab--active" : ""}`}
              onClick={() => onSelect(t)}
            >
              {t.label}
              {t.count && (
                <span
                  className={`tab__count ${
                    t.countTone === "primary" ? "tab__count--primary" : "tab__count--plain"
                  }`}
                >
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   Main column
   ========================================================================== */

function StorySection({ profile }) {
  const name =
    profile?.officialLegalName || profile?.organizationName || "Grace Children's Sanctuary";
  const director =
    profile?.directorFullName || profile?.directorName || "Dr. Sarah Jenkins, Ed.D., LCSW";
  const directorTitle = profile?.directorTitle || "Executive Director";
  const directorCredentials = profile?.directorCredentials;
  const story = profile?.publicStory ||
    "Founded in 2011, Grace Children's Sanctuary was created as a peaceful transition home for siblings separated by foster emergencies. Located across 6 wooded acres in southwestern Austin, we provide holistic trauma-informed therapeutic care, private tutoring, certified dietary programs, and warm familial security for vulnerable youth across Central Texas.";
  const directorQuote = profile?.directorQuote ||
    "Every child arriving through our front porch carries courage beyond measure. Our vow to them—and to every donor who stands with us—is complete transparency, unwavering emotional security, and an environment where joy is rebuilt day by day.";

  return (
    <section className="panel story section-anchor" id="overview">
      <div className="story__intro">
        <span className="eyebrow c-primary">
          {profile?.foundedYear ? `Serving since ${profile.foundedYear}` : "Rooted in Dignity & Care"}
        </span>
        <h2 className="t-headline-lg c-on-surface tracking-tight">{name}: Our Mission &amp; Community Story</h2>
        <p className="t-body-lg c-variant">
        {story}
        </p>
      </div>

      <div className="director">
        <div className="director__photo">
          {profile?.directorPhotoUrl ? (
            <img src={profile.directorPhotoUrl} alt={director} />
          ) : profile ? (
            <span className="director__initials" aria-hidden="true">
              {director.trim().charAt(0).toUpperCase()}
            </span>
          ) : (
            <img src={IMG.director} alt={director} />
          )}
        </div>
        <div className="director__body">
          <div className="director__head">
            <div>
              <h3 className="t-title-md c-on-surface">{director}</h3>
              <p className="t-body-sm c-variant">
                {directorTitle}{directorCredentials ? ` • ${directorCredentials}` : ""}
                {profile?.registrationNumber ? ` • ${profile.registrationNumber}` : ""}
              </p>
            </div>
            <span className="badge-pill t-label-sm">Licensed Practitioner</span>
          </div>
          <p className="t-body-sm c-variant is-italic">
            “{directorQuote}”
          </p>
        </div>
      </div>

      <div className="pillars">
        {PILLARS.map((p) => (
          <div className="pillar" key={p.title}>
            <Icon name={p.icon} className={`pillar__icon ${p.tone}`} />
            <h4 className="t-title-md t-base c-on-surface">{p.title}</h4>
            <p className="t-body-sm c-variant">{p.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function NeedCard({ need, onDonate }) {
  return (
    <div className="need">
      <div className="need__top">
        <div className="need__top-row">
          <span className={`chip chip--${need.tone} t-label-sm`}>{need.tag}</span>
          <span className="t-label-sm c-variant">{need.deadline}</span>
        </div>
        <div className="need__img">
          <img src={need.img} alt={need.title} />
        </div>
        <div>
          <h3 className="t-title-md c-on-surface">{need.title}</h3>
          <p className="need__desc t-body-sm">{need.desc}</p>
        </div>
      </div>

      <div className="need__bottom">
        <div className="need__progress">
          <div className="need__row t-label-sm">
            <span className="c-on-surface is-bold">{need.raised} raised</span>
            <span className={`c-${need.tone} is-bold`}>{need.pct}%</span>
          </div>
          <div className="progress">
            <div
              className={`progress__bar tone-bg-${need.tone}`}
              style={{ width: `${need.pct}%` }}
            />
          </div>
          <div className="need__row t-xs c-variant">
            <span>Goal: {need.goal}</span>
            <span>{need.remaining} needed</span>
          </div>
        </div>
        <button
          type="button"
          className={`btn btn--${need.btnTone} btn--block btn--card t-label-md`}
          onClick={() => onDonate(need.id)}
        >
          {need.cta}
        </button>
      </div>
    </div>
  );
}

function NeedsSection({ onDonate, profile, needs }) {
  const name =
    profile?.officialLegalName || profile?.organizationName || "Grace Sanctuary";
  const displayNeeds = needs && needs.length ? needs : NEEDS;
  return (
    <section className="needs section-anchor" id="active-needs-section">
      <div className="section-head">
        <div>
          <div className="section-head__kicker c-primary">
            <span className="ping" />
            Immediate Relief Pipeline
          </div>
          <h2 className="t-headline-lg c-on-surface tracking-tight">Active Needs for {name}</h2>
        </div>
        <p className="t-body-sm c-variant">Direct supply delivery fulfilled via local verified merchants</p>
      </div>

      <div className="need-grid">
        {displayNeeds.map((n) => (
          <NeedCard key={n.id} need={n} onDonate={onDonate} />
        ))}
      </div>
    </section>
  );
}

function DeliveriesSection() {
  return (
    <section className="deliveries section-anchor" id="deliveries">
      <div className="section-head section-head--row">
        <div className="stack-1">
          <div className="section-head__kicker c-tertiary">
            <Icon name="verified" />
            Cryptographic Proof Feed
          </div>
          <h2 className="t-headline-lg c-on-surface tracking-tight">Verified Deliveries &amp; Milestones</h2>
        </div>
        <a className="link-more t-label-md" href="#">
          View All 31 Receipts
          <Icon name="arrow_forward" />
        </a>
      </div>

      <div className="delivery-list">
        {DELIVERIES.map((d) => (
          <div className="delivery" key={d.id}>
            <div className="delivery__photo">
              <img src={d.img} alt={d.title} />
              <span className="delivery__date t-label-sm">{d.date}</span>
            </div>

            <div className="delivery__body">
              <div className="delivery__text">
                <div className="delivery__ledger-row">
                  <span className="delivery__ledger chip chip--tertiary chip--pill t-label-sm is-bold">
                    <Icon name="lock" />
                    KindNest Ledger #{d.id}
                  </span>
                  <span className="t-xs c-variant">{d.vendorLabel}</span>
                </div>
                <h3 className="t-title-md c-on-surface">{d.title}</h3>
                <p className="t-body-sm c-variant">{d.text}</p>
              </div>

              <div className="delivery__foot">
                <div className="delivery__signed">
                  <Icon name="task_alt" />
                  <span>Signed by: {d.signedBy}</span>
                </div>
                <a className="receipt-link" href="#">
                  Download Vendor Receipt
                  <Icon name="download" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function FacilitySection({ profile }) {
  const uploadedSpaces = [1, 2, 3, 4]
    .map((number) => ({
      img: profile?.[`space${number}ImageUrl`],
      title: profile?.[`space${number}Title`],
      text: profile?.[`space${number}Description`],
    }))
    .filter((space) => space.img || space.title || space.text);
  const spaces = profile ? uploadedSpaces : SPACES;

  return (
    <section className="panel facility section-anchor" id="facility">
      <div className="facility__intro">
        <span className="eyebrow c-secondary">Physical Environment</span>
        <h2 className="t-headline-lg c-on-surface tracking-tight">The Sanctuary Grounds &amp; Living Spaces</h2>
        <p className="t-body-md c-variant">
          {profile?.campusSetting || `We operate three family-style homes across our Hill Country campus: The Oak Residence (boys
          8–17), The Willow Cottage (girls 8–17), and The Sprout House (early childhood 2–7), ensuring
          age-appropriate community spaces.`}
        </p>
      </div>

      <div className="facility__grid">
        {spaces.length ? spaces.map((s, index) => (
          <div className="space-card" key={s.title || `space-${index}`}>
            <div className="space-card__img">
              {s.img ? (
                <img src={s.img} alt={s.title || "Sanctuary living space"} />
              ) : (
                <span className="material-symbols-outlined" aria-hidden="true">photo</span>
              )}
            </div>
            <p className="t-title-md t-base c-on-surface">{s.title || `Living space ${index + 1}`}</p>
            <p className="t-body-sm t-xs c-variant">{s.text}</p>
          </div>
        )) : (
          <p className="t-body-sm c-variant">Facility photos have not been added yet.</p>
        )}
      </div>
    </section>
  );
}

/* ==========================================================================
   Sidebar
   ========================================================================== */

function DonationBox({ selectedNeedKey, onNeedChange, profile, needs }) {
  const { userId, accessToken, role, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [amount, setAmount] = useState("50");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const isDonor = isAuthenticated && role === "DONOR";

  const value = amount || "0";
  const name =
    profile?.officialLegalName || profile?.organizationName || "Grace Sanctuary";
  const label = `Support ${name} (${formatINR(value)})`;
  const availableNeeds = needs && needs.length ? needs : NEEDS;
  const selectedNeed =
    availableNeeds.find((need) => need.id === selectedNeedKey) ||
    availableNeeds[0];

  const handleDonation = async () => {
    setErrorMessage("");

    const donationAmount = Number(amount);
    if (!Number.isFinite(donationAmount) || donationAmount < 1) {
      setErrorMessage("Enter a donation amount of at least ₹1 (100 paise).");
      return;
    }

    if (!selectedNeed?.donationNeedId) {
      setErrorMessage(
        "This need is not connected to a backend need yet. Configure its donation need ID."
      );
      return;
    }

    if (!isDonor || !userId || !accessToken) {
      setErrorMessage("Sign in with a donor account before making a donation.");
      return;
    }

    setIsSubmitting(true);

    try {
      const transaction = await startDonationCheckout({
        donorId: userId,
        needId: selectedNeed.donationNeedId,
        amount: donationAmount,
        description: selectedNeed.title,
        accessToken,
      });
      navigate("/donation-success", {
        state: {
          transaction,
          need: {
            id: selectedNeed.id,
            title: selectedNeed.title,
            name,
            description: selectedNeed.desc,
            image: selectedNeed.img || profile?.publicProfileImageUrl || "",
            location:
              profile?.physicalFacilityAddress ||
              profile?.facilityAddress ||
              "Location not provided",
            category: selectedNeed.tag,
            sharePath: location.pathname,
          },
        },
      });
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not start your donation."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="panel side-card side-card--lift" id="direct-support">
      <div className="side-card__row">
        <span className="t-headline-sm c-on-surface">Direct Support</span>
        <span className="chip chip--tertiary chip--pill t-label-sm is-bold">
          <Icon name="lock" size={14} />
          100% Escrow
        </span>
      </div>

      <p className="t-body-sm c-variant">
        KindNest transfers 100% of your tax-deductible gift directly to approved local suppliers for
        Grace Sanctuary's immediate verified needs.
      </p>

      <div className="field">
        <label className="field__label t-label-sm" htmlFor="donation-need">
          Support an Active Need
        </label>
        <select
          id="donation-need"
          className="donation-need-select t-body-sm"
          value={selectedNeed?.id || selectedNeedKey}
          onChange={(event) => onNeedChange(event.target.value)}
        >
          {availableNeeds.map((need) => (
            <option key={need.id} value={need.id}>
              {need.title}
              {need.donationNeedId ? "" : " (setup required)"}
            </option>
          ))}
        </select>
      </div>

      <div className="amounts">
        {PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            className={`amount t-label-md ${String(p) === amount ? "amount--active" : ""}`}
            onClick={() => setAmount(String(p))}
          >
            ₹{p}
          </button>
        ))}
      </div>

      <div className="field">
        <label className="field__label t-label-sm" htmlFor="custom-amount">
          One-Time Donation Amount
        </label>
        <div className="money">
          <span className="money__sign t-headline-sm">₹</span>
          <input
            id="custom-amount"
            className="money__input"
            type="number"
            min="1"
            step="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
      </div>

      <div className="toggle">
        <button
          type="button"
          className="toggle__btn toggle__btn--on t-label-sm"
        >
          Give Once
        </button>
        <button
          type="button"
          className="toggle__btn t-label-sm"
          disabled
          title="Recurring donations are not supported by this donation API yet."
        >
          Monthly (coming soon)
        </button>
      </div>

      {!selectedNeed?.donationNeedId && (
        <p className="donation-message donation-message--error" role="alert">
          Configure the backend UUID for this need to enable donations.
        </p>
      )}

      {isDonor ? (
        <button
          type="button"
          className="btn btn--primary btn--shadow btn--block btn--cta t-label-md"
          onClick={handleDonation}
          disabled={isSubmitting}
        >
          <Icon name="favorite" size={18} />
          <span>
            {isSubmitting
              ? isDonationTestMode()
                ? "Opening Razorpay test checkout…"
                : "Opening secure checkout…"
              : isDonationTestMode()
                ? `Open Razorpay test checkout (${formatINR(value)})`
                : label}
          </span>
        </button>
      ) : (
        <Link
          to={isAuthenticated ? "/login" : "/donor-registration"}
          state={{ needId: selectedNeed?.donationNeedId, amount: Number(amount) }}
          className="btn btn--primary btn--shadow btn--block btn--cta t-label-md"
        >
          <Icon name="favorite" size={18} />
          <span>{isAuthenticated ? "Sign in as a donor" : "Continue as a donor"}</span>
        </Link>
      )}

      {errorMessage && (
        <p className="donation-message donation-message--error" role="alert">
          {errorMessage}
        </p>
      )}
      {isDonor && (
        <p className="t-xs c-variant" style={{ textAlign: "center" }}>
          {isDonationTestMode()
            ? isDonationDemoMode()
              ? "Prototype demo mode: if no test payment is made within 2 minutes, a DEMO record is saved. It is not paid."
              : "Test mode: complete your payment in Razorpay test checkout. No real funds are charged."
            : "Complete your payment in Razorpay secure checkout."}
        </p>
      )}

      <p className="t-xs c-variant" style={{ textAlign: "center" }}>
        IRS 501(c)(3) Tax Receipt issued instantly via email.
      </p>
    </div>
  );
}

function CredentialsCard({ profile }) {
  const credentials = CREDENTIALS.map((credential) => {
    if (credential.title === "DFPS Childcare License" && profile?.registrationNumber) {
      return {
        ...credential,
        text: `Registration / license number ${profile.registrationNumber}.`,
      };
    }

    return credential;
  });

  return (
    <div className="panel side-card side-card--mid section-anchor" id="audits">
      <div className="side-card__row" style={{ justifyContent: "flex-start", gap: "0.5rem" }}>
        <Icon name="verified_user" size={24} className="c-tertiary" />
        <h3 className="t-headline-sm c-on-surface">State &amp; Legal Credentials</h3>
      </div>

      <div className="credentials t-body-sm">
        {credentials.map((c) => (
          <div className="credential" key={c.title}>
            <div className="credential__row">
              <span className="credential__title">{c.title}</span>
              {c.badge && (
                <span className={`chip chip--${c.badge.tone} chip--rect-sm t-label-sm`}>
                  {c.badge.label}
                </span>
              )}
              {c.mono && <span className="mono">{c.mono}</span>}
            </div>
            <p className="credential__text">{c.text}</p>
          </div>
        ))}
      </div>

      <div className="disclosures">
        <p className="t-label-sm c-variant is-upper tracking-wider">Public Disclosures</p>
        <div className="disclosure-list">
          {DISCLOSURES.map((d) => (
            <a className="disclosure" href="#" key={d.name}>
              <div className="disclosure__left">
                <Icon name={d.icon} className={d.tone} />
                <span className="disclosure__name t-label-sm">{d.name}</span>
              </div>
              <Icon name="download" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

function LocationCard({ profile }) {
  const address =
    profile?.physicalFacilityAddress || profile?.facilityAddress ||
    "12400 Shady Oak Lane, Austin, TX 78737";
  const phone = profile?.directPhoneNumber || profile?.phoneNumber || "(512) 555-0194";
  const email = profile?.officialWorkEmail || profile?.email;

  return (
    <div className="panel side-card side-card--tight">
      <div className="side-card__row">
        <h3 className="t-headline-sm c-on-surface">Sanctuary Location</h3>
        <Icon name="pin_drop" size={24} className="c-variant" />
      </div>

      <div className="map" data-location={address}>
        <div className="map__label">
          <span className="t-label-sm c-on-surface">{address}</span>
          <span className="t-xs c-tertiary is-bold">Secure Facility</span>
        </div>
      </div>

      <div className="address t-xs c-variant">
        <p>
          <Icon name="location_on" className="c-primary" />
          <span>{address}</span>
        </p>
        <p>
          <Icon name="phone" className="c-secondary" />
          <span>{phone}{email ? ` • ${email}` : ""}</span>
        </p>
        <p>
          <Icon name="lock" className="c-tertiary" />
          <span>Visitor access requires DFPS background pre-authorization</span>
        </p>
      </div>
    </div>
  );
}

function VolunteerCard({ onApply }) {
  return (
    <div className="volunteer">
      <div className="volunteer__title">
        <Icon name="volunteer_activism" size={24} />
        <h4 className="t-title-md c-on-surface">Volunteer With Us</h4>
      </div>
      <p className="t-body-sm c-variant">
        We welcome weekend reading mentors, certified STEM tutors, and landscape caretakers. All
        volunteers complete an Austin Police Department and DFPS background screen.
      </p>
      <button type="button" className="btn btn--secondary btn--block btn--card t-label-md" onClick={onApply}>
        Apply to Volunteer
      </button>
    </div>
  );
}

/* ==========================================================================
   Contact modal
   ========================================================================== */

function ContactModal({ onClose, profile }) {
  const name =
    profile?.officialLegalName || profile?.organizationName || "Grace Children's Sanctuary";
  const location =
    profile?.physicalFacilityAddress || profile?.facilityAddress || "Austin, Texas";

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = (e) => {
    e.preventDefault();
    window.alert(`Inquiry submitted to ${name} care coordination.`);
    onClose();
  };

  return (
    <div
      className="modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-title"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal__dialog">
        <div className="modal__head">
          <div>
            <h3 id="contact-title" className="t-headline-md c-on-surface">Contact {name}</h3>
            <p className="t-body-sm c-variant">{location} • Care Management Team</p>
          </div>
          <button type="button" className="modal__close" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>

        <form className="form" onSubmit={submit}>
          <div>
            <label className="form__label t-label-sm" htmlFor="c-name">Your Full Name</label>
            <input id="c-name" className="form__control" type="text" placeholder="Elena Vance" required />
          </div>
          <div>
            <label className="form__label t-label-sm" htmlFor="c-email">Email Address</label>
            <input id="c-email" className="form__control" type="email" placeholder="elena@example.org" required />
          </div>
          <div>
            <label className="form__label t-label-sm" htmlFor="c-topic">Inquiry Topic</label>
            <select id="c-topic" className="form__control">
              <option>General Support or Question</option>
              <option>Corporate Sponsorship &amp; Matching</option>
              <option>Volunteer Mentorship Program</option>
              <option>DFPS Sibling Placement Coordination</option>
            </select>
          </div>
          <div>
            <label className="form__label t-label-sm" htmlFor="c-msg">Message</label>
            <textarea
              id="c-msg"
              className="form__control"
              rows={3}
              placeholder={`How can our community help or coordinate with ${name}...`}
              required
            />
          </div>
          <button type="submit" className="btn btn--primary btn--block form__submit t-label-md">
            Send Verified Message
          </button>
        </form>
      </div>
    </div>
  );
}

/* ==========================================================================
   Page
   ========================================================================== */

export default function SanctuaryProfile() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("overview");
  const [contactOpen, setContactOpen] = useState(false);
  const [selectedNeedKey, setSelectedNeedKey] = useState(NEEDS[0].id);
  const [liveNeeds, setLiveNeeds] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loadedForId, setLoadedForId] = useState(null);
  const [profileError, setProfileError] = useState("");
  const profileLoading = Boolean(id && loadedForId !== id);

  useEffect(() => {
    if (!id) return undefined;

    let isCurrent = true;
    Promise.all([
      getOrphanageById(id),
      getOrphanageProfile(id),
      getFacilitiesByRegistrationId(id),
      getNeedsByOrphanageId(id).catch(() => []),
    ])
      .then(([record, orphanageProfile, facilities, rawNeeds]) => {
        if (!record || typeof record !== "object") {
          throw new Error("The requested sanctuary profile was not found.");
        }
        if (isCurrent) {
          const mappedLiveNeeds = Array.isArray(rawNeeds)
            ? rawNeeds
                .map((item) => {
                  try {
                    const mapped = mapApiNeed(item);
                    return {
                      id: mapped.id,
                      donationNeedId: mapped.id,
                      tone:
                        mapped.urgency === "critical"
                          ? "primary"
                          : mapped.urgency === "high"
                            ? "secondary"
                            : "tertiary",
                      tag: mapped.categoryLabel,
                      deadline: mapped.badge.label,
                      img: mapped.image || IMG.needBedding,
                      title: mapped.title,
                      desc: mapped.description,
                      raised: formatINR(mapped.raised),
                      pct: mapped.percent,
                      goal: formatINR(mapped.goal),
                      remaining: formatINR(Math.max(mapped.goal - mapped.raised, 0)),
                      cta: "Fulfill Need",
                      btnTone: mapped.urgency === "critical" ? "primary" : "secondary",
                    };
                  } catch {
                    return null;
                  }
                })
                .filter(Boolean)
            : [];
          setLiveNeeds(mappedLiveNeeds);
          if (mappedLiveNeeds.length > 0) {
            setSelectedNeedKey(mappedLiveNeeds[0].id);
          }

          const profile = hasOrphanageProfileData(orphanageProfile)
            ? orphanageProfile
            : {};
          const publishedFacilities = facilities.filter(
            (facility) => facility.isPublished !== false
          );
          const mergedProfile = {
            ...record,
            ...profile,
            id: record.id || record.orphanageId || id,
            orphanageId: record.orphanageId || record.id || id,
            registrationId: id,
            officialLegalName:
              profile.displayName ||
              record.officialLegalName ||
              record.organizationName ||
              record.orphanageName,
            licensedChildCapacity:
              profile.totalCapacity ??
              record.licensedChildCapacity ??
              record.licensedCapacity,
            currentResidents:
              profile.currentChildrenCount ?? record.currentResidents,
            publicPitch: profile.shortDescription ?? record.publicPitch,
            publicStory:
              profile.aboutUs || profile.mission || record.publicStory,
            publicProfileImageUrl:
              profile.profilePhotoUrl || record.publicProfileImageUrl,
            publicSealImageUrl: profile.logoUrl || record.publicSealImageUrl,
            officialWorkEmail: profile.publicEmail || record.officialWorkEmail,
            directPhoneNumber: profile.publicPhone || record.directPhoneNumber,
            websiteUrl: profile.websiteUrl || record.websiteUrl,
            directorPhotoUrl: profile.directorPhotoUrl || record.directorPhotoUrl,
            directorQuote: profile.directorQuote || record.directorQuote,
            directorTitle: profile.directorTitle || record.directorTitle,
            directorCredentials:
              profile.directorCredentials || record.directorCredentials,
            foundedYear: profile.foundedYear ?? record.foundedYear,
            campusSetting: profile.campusSetting || record.campusSetting,
            residentAgeRange:
              profile.residentAgeRange ||
              (profile.minimumAge != null || profile.maximumAge != null
                ? `${profile.minimumAge ?? "?"}–${profile.maximumAge ?? "?"} years`
                : record.residentAgeRange),
          };
          publishedFacilities.slice(0, 4).forEach((facility, index) => {
            const number = index + 1;
            mergedProfile[`space${number}Title`] = facility.name;
            mergedProfile[`space${number}Description`] = facility.description;
            mergedProfile[`space${number}ImageUrl`] = facility.photoUrl;
          });
          setProfile(mergedProfile);
          setProfileError("");
          setLoadedForId(id);
        }
      })
      .catch((error) => {
        if (isCurrent) {
          setProfileError(
            error instanceof Error ? error.message : "Could not load this sanctuary profile."
          );
          setLoadedForId(id);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [id]);

  const openContact = () => setContactOpen(true);
  const closeContact = () => setContactOpen(false);
  const selectNeedForDonation = (needKey) => {
    setSelectedNeedKey(needKey);
    document.getElementById("direct-support")?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  const selectTab = (tab) => {
    setActiveTab(tab.id);
    scrollToId(tab.target);
  };

  if (id && profileLoading) {
    return (
      <>
        <Navbar />
        <main className="main">
          <div className="panel" role="status">Loading sanctuary profile…</div>
        </main>
        <Footer />
      </>
    );
  }

  if (id && profileError) {
    return (
      <>
        <Navbar />
        <main className="main">
          <div className="panel" role="alert">
            <h1 className="t-headline-md c-on-surface">Could not load this sanctuary</h1>
            <p className="t-body-sm c-variant">{profileError}</p>
            <Link className="btn btn--soft" to="/sanctuaries">Return to sanctuaries</Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const activeNeeds = id && liveNeeds.length > 0 ? liveNeeds : NEEDS;

  return (
    <>
      <Navbar/>
      <main className="main">
        <Hero profile={profile} />
        <TabBar active={activeTab} onSelect={selectTab} />

        <div className="content">
          <div className="content__grid">
            <div className="col-main">
              <StorySection profile={profile} />
              <NeedsSection
                onDonate={selectNeedForDonation}
                profile={profile}
                needs={activeNeeds}
              />
              <DeliveriesSection />
              <FacilitySection profile={profile} />
            </div>

            <div className="col-side">
              <DonationBox
                selectedNeedKey={selectedNeedKey}
                onNeedChange={setSelectedNeedKey}
                profile={profile}
                needs={activeNeeds}
              />
              <CredentialsCard profile={profile} />
              <LocationCard profile={profile} />
              <VolunteerCard onApply={openContact} />
            </div>
          </div>
        </div>

        {contactOpen && <ContactModal onClose={closeContact} profile={profile} />}
      </main>
      <Footer />
    </>
  );
}