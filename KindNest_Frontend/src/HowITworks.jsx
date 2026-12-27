import { useState } from "react";
import { Link } from "react-router-dom";
import "./HowITworks.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

const faqItems = [
  {
    question: "How quickly do funds or supplies reach the sanctuary?",
    answer:
      "Timing depends on the request and the home. Check the request details for its current status and any updates shared by the home.",
  },
  {
    question: "Can I send a personal message or letter to the children?",
    answer:
      "Messaging availability depends on the home and account features enabled. Keep communication within the platform and avoid sharing sensitive personal information.",
  },
  {
    question: "How does KindNest verify that each orphanage is legitimate?",
    answer:
      "Review the registration and profile information shown for each home. If you need more detail before contributing, use the contact options available on the profile.",
  },
  {
    question: "Are my donations tax-deductible?",
    answer:
      "Tax treatment depends on your location and the organisation receiving the contribution. Check local rules and consult a qualified tax professional; KindNest does not determine eligibility for tax relief.",
  },
];

export default function HowITworks() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <main className="kindnest-page">
      <Navbar />
      {/* Hero Section */}
      <section className="kindnest-hero">
        <div className="hero-badge">
          <span className="material-symbols-outlined">favorite</span>
          <span>How It Works</span>
        </div>

        <h1>Together, We Can Make a Difference</h1>

        <p className="hero-subtitle">
          From choosing a cause to seeing the impact, every step of your
          contribution is crafted to bring secure, transparent, and joyful
          support directly to children in verified homes.
        </p>

        <div className="trust-pills">
          <div className="trust-pill">
            <span className="material-symbols-outlined secure">account_balance</span>
            <span>Review details before giving</span>
          </div>
          <div className="trust-pill">
            <span className="material-symbols-outlined verified">verified</span>
            <span>Explore home profiles</span>
          </div>
          <div className="trust-pill">
            <span className="material-symbols-outlined photo">photo_camera</span>
            <span>Photo-Documented Delivery Proof</span>
          </div>
        </div>
      </section>

      {/* Steps Section */}
      <section className="kindnest-steps">
        <div className="section-header">
          <div className="title-wrap">
            <span className="eyebrow">Accountability Pathway</span>
            <h2>5 Steps to Dignified, Verifiable Impact</h2>
          </div>

          <p>
            A seamless protocol connecting benevolent donors with registered homes,
            bypassing intermediaries entirely.
          </p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <div className="step-top">
              <span className="step-number primary-bg">01</span>
              <div className="step-icon primary-soft">
                <span className="material-symbols-outlined">cottage</span>
              </div>
            </div>

            <h3>Explore Orphanages</h3>
            <p>
              Discover verified orphanages and learn about their mission,
              children, current needs, and ongoing programs.
            </p>

            <div className="step-tag">
              <span className="material-symbols-outlined">domain_verification</span>
              Legal registration verified
            </div>
          </div>

          <div className="step-card">
            <div className="step-top">
              <span className="step-number secondary-bg">02</span>
              <div className="step-icon secondary-soft">
                <span className="material-symbols-outlined">volunteer_activism</span>
              </div>
            </div>

            <h3>Choose a Cause</h3>
            <p>
              Select specific causes you wish to support: textbooks, winter
              clothing, nutrition, medicine, or tuition support.
            </p>

            <div className="step-tag">
              <span className="material-symbols-outlined">inventory_2</span>
              Direct item-based wishlists
            </div>
          </div>

          <div className="step-card">
            <div className="step-top">
              <span className="step-number primary-bg">03</span>
              <div className="step-icon primary-soft">
                <span className="material-symbols-outlined">lock</span>
              </div>
            </div>

            <h3>Make a Donation</h3>
            <p>
              Choose your contribution amount and execute a zero-friction gift
              backed by bank-grade 256-bit encryption.
            </p>

            <div className="step-tag">
              <span className="material-symbols-outlined">security</span>
              Zero platform fee cut
            </div>
          </div>

          <div className="step-card">
            <div className="step-top">
              <span className="step-number secondary-bg">04</span>
              <div className="step-icon secondary-soft">
                <span className="material-symbols-outlined">local_shipping</span>
              </div>
            </div>

            <h3>Support Reaches Them</h3>
            <p>
              Funds unlock straight to certified local vendors who fulfill goods
              directly to the sanctuary's doorstep.
            </p>

            <div className="step-tag">
              <span className="material-symbols-outlined">pin_drop</span>
              Doorstep escrow sign-off
            </div>
          </div>

          <div className="step-card">
            <div className="step-top">
              <span className="step-number tertiary-bg">05</span>
              <div className="step-icon tertiary-soft">
                <span className="material-symbols-outlined">mood</span>
              </div>
            </div>

            <h3>Make a Difference</h3>
            <p>
              Witness real joy unfold. Children gain safe classrooms, warm meals,
              and the assurance of a caring world.
            </p>

            <div className="step-tag">
              <span className="material-symbols-outlined">receipt_long</span>
              Live photographic report
            </div>
          </div>
        </div>
      </section>

      {/* Transparency Section */}
      <section className="kindnest-transparency">
        <div className="transparency-left">
          <div className="mini-label">
            <span className="material-symbols-outlined">policy</span>
            <span>The Uncompromising Audit</span>
          </div>

          <h2>Clear information for each request</h2>

          <p>
            Review the information available on a request, choose whether to
            contribute, and check your account for records and updates.
          </p>

          <div className="metric-boxes">
            <div className="metric-box">
              <span className="metric-value primary">Details</span>
              <span className="metric-text">
                Request information available before you contribute
              </span>
            </div>

            <div className="metric-box">
              <span className="metric-value secondary">Updates</span>
              <span className="metric-text">
                Check your account for updates from participating homes
              </span>
            </div>
          </div>
        </div>

        <div className="transparency-right">
          <div className="feature-wide">
            <div className="feature-icon teal">
              <span className="material-symbols-outlined">storefront</span>
            </div>
            <div>
              <h3>Direct Vendor Settlement</h3>
              <p>
                We never wire unrestricted lump sums. KindNest settles invoices
                straight with vetted local agricultural cooperatives, pharmacy
                partners, and school supply purveyors.
              </p>
            </div>
          </div>

          <div className="feature-grid">
            <div className="feature-card">
              <div className="feature-icon coral">
                <span className="material-symbols-outlined">photo_library</span>
              </div>
              <div>
                <h3>GPS Delivery Proof</h3>
                <p>
                  Every delivery requires two-party signoff. Director signatures
                  and time-stamped unboxing photos are uploaded directly into
                  donor journals.
                </p>
              </div>
            </div>

            <div className="feature-card">
              <div className="feature-icon mint">
                <span className="material-symbols-outlined">assignment_turned_in</span>
              </div>
              <div>
                <h3>Contribution records</h3>
                <p>
                  Review contribution confirmations and available records in your account.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="kindnest-story">
        <div className="story-visual">
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAGLn-UnQj5ixMsdI01FaADwF-7zWTSkdZ-WHN3WmUyDXmpy_4bPMHe4YNYM51nTiiWZchXiIaTcdUpui7XFuqvWCOaoaUfrf-tFfanrg6EPT1FwXvPahOY6RI8Xn8QuxoaRUKdegwpbjcUyQm4hIfmdcRW5G_o-CdRdowPz6hUdL-HqGEk1wAWUBMZr_p1gk6XBrOyj3X-Th2v350RErSDgrEVT-wO-Esw2i5wYkE9KfULCVtmC0Iz"
            alt="Children reading and eating together"
          />
          <div className="story-overlay">
            <div className="story-tag">
              <span className="material-symbols-outlined">verified</span>
              St. Jude Children's Sanctuary • Kenya
            </div>
            <p>Supplied with 120 sets of textbooks and year-round dairy provisions.</p>
          </div>
        </div>

        <div className="story-text">
          <span className="story-label">Real People, Dignified Stories</span>
          <h3>
            “We don't need charity that forgets us next month. We needed a
            reliable lifeline.”
          </h3>
          <p>
            With KindNest, orphanages don't rely on random drop-offs or guesswork.
            They publish precise requirements for winter shoes, dental checkups, or
            science lab supplies, and donor partners fulfill them with complete
            accountability.
          </p>

          <div className="author-row">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDyYUNCrtkkzhUUmRaTrSlgs5MdMsZqnAecsAs7wzUIRvy9EVnEdB7q8Nd4gRPg2c2S6ov1x9zJhzTORa8taACC_oRTjN3ynpNGVNSUIoN-ynHcGhs3Lx3YsZEjXyWeBVkPCDUmRXykEXxlOo2o0dOfHFs-H63ov4s1zRTOjEmm-nPYWVt6ab5npYcwe5Cf0S4FEGtxkCGLkbD3Fet8vTmzWjAK2JQlsiSYujH4gxOc32CrA59y97a1"
              alt="Sister Margaret Ochieng"
            />
            <div>
              <p className="author-name">Sister Margaret Ochieng</p>
              <p className="author-role">Director, Sunrise Hope Sanctuary</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="kindnest-faq">
        <div className="faq-header">
          <span className="eyebrow">Got Questions?</span>
          <h2>Frequently Asked Questions</h2>
          <p>
            Everything you need to know about our vetting procedures, donation
            channels, and confirmation logs.
          </p>
        </div>

        <div className="faq-list">
          {faqItems.map((item, index) => {
            const isOpen = openFaq === index;

            return (
              <div
                key={item.question}
                className={`faq-item ${isOpen ? "open" : ""}`}
              >
                <button
                  type="button"
                  className="faq-toggle"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? -1 : index)}
                >
                  <span>{item.question}</span>
                  <span className="material-symbols-outlined faq-icon">
                    {isOpen ? "expand_less" : "expand_more"}
                  </span>
                </button>

                <div className={`faq-content ${isOpen ? "show" : ""}`}>
                  <p>{item.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="kindnest-cta">
        <div className="cta-content">
          <div className="cta-badge">
            <span className="material-symbols-outlined">volunteer_activism</span>
            Ready to Make an Impact?
          </div>

          <h2>Ready to brighten a child’s tomorrow?</h2>
          <p>
            Browse current requests or explore the children&apos;s homes listed in the directory.
          </p>
        </div>

        <div className="cta-actions">
          <Link to="/needs" className="primary-btn">
            Start Making a Difference
            <span className="material-symbols-outlined">arrow_forward</span>
          </Link>
          <Link to="/sanctuaries" className="secondary-btn">
            Browse Orphanages
          </Link>
        </div>
      </section>
      <Footer />
    </main>
  );
}
