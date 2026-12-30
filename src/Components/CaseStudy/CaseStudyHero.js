// src/Components/CaseStudy/CaseStudyHero.js
import React from "react";
import { Link, useParams } from "react-router-dom";
import { FaExternalLinkAlt, FaArrowLeft, FaCheck, FaLock } from "react-icons/fa";
import Navbar from "../Navbar";
import Footer from "../Footer";
import caseStudies from "./CaseStudyData";
import "./CaseStudy.css";

const CaseStudy = () => {
  const { slug } = useParams();
  const p = caseStudies.find((c) => c.slug === slug);

  if (!p) {
    return (
      <>
        <Navbar />
        <main className="cs">
          <div className="cs-not-found">
            <h1>Project not found</h1>
            <Link to="/project" className="cs-back">
              <FaArrowLeft /> Back to Projects
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="cs" style={{ "--accent": p.accent }}>
        {/* Back link */}
        <Link to="/project" className="cs-back">
          <FaArrowLeft /> Back to Projects
        </Link>

        {/* ===== HERO: 2-column, text left / image right ===== */}
        <header className="cs-hero-head">
          <div className="cs-hero-left">
            {/* Category + year + duration pills */}
            <div className="cs-pills">
              {p.status && (
                <span className="cs-pill cs-pill-status">
                  <FaCheck aria-hidden="true" /> {p.status}
                </span>
              )}
              {p.category && (
                <span className="cs-pill cs-pill-cat">{p.category}</span>
              )}
              {p.year && <span className="cs-pill">📅 {p.year}</span>}
              {p.duration && <span className="cs-pill">⏱️ {p.duration}</span>}
            </div>

            {/* Big title */}
            <h1 className="cs-big-title">{p.title}</h1>

            {/* Description */}
            <p className="cs-hero-desc">{p.tagline}</p>

            {/* Stack pills */}
            <div className="cs-stack">
              {p.stack.map((tech) => (
                <span key={tech} className="cs-stack-pill">
                  {tech}
                </span>
              ))}
            </div>

            {/* CTA — live link if there is one, otherwise GitHub, otherwise none */}
            {(p.liveUrl || p.sourceUrl) && (
            <div className="cs-hero-actions">
              {p.liveUrl ? (
                <a
                  href={p.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cs-visit-btn"
                >
                  {p.liveLabel || "View Live Site"} <FaExternalLinkAlt aria-hidden="true" />
                </a>
              ) : (
                <a
                  href={p.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="cs-visit-btn"
                >
                  View on GitHub <FaExternalLinkAlt aria-hidden="true" />
                </a>
              )}
            </div>
            )}
          </div>

          <div className="cs-hero-right">
            <div className="cs-hero-device">
              {p.hero ? (
                <img src={p.hero} alt={`${p.title} preview`} />
              ) : (
                <div className="cs-textcover" aria-hidden="true">{p.title}</div>
              )}
            </div>
          </div>
        </header>

        {/* ===== GALLERY (only for projects that define one) ===== */}
        {p.gallery && (
          <section className="cs-section">
            <span className="cs-section-eyebrow">Gallery</span>
            <h2 className="cs-section-title">A look inside</h2>
            <div className={`cs-gallery${p.galleryLayout ? ` cs-gallery-${p.galleryLayout}` : ""}`}>
              {p.gallery.map((g) => (
                <figure key={g.title} className={`cs-shot cs-shot-${g.shape}`}>
                  {p.galleryLayout === "phones" ? (
                    <a
                      href={g.img}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${p.title}: ${g.title}, full size (opens in a new tab)`}
                    >
                      <img src={g.img} alt={`${p.title}: ${g.title}`} loading="lazy" />
                    </a>
                  ) : (
                    <img src={g.img} alt={`${p.title}: ${g.title}`} loading="lazy" />
                  )}
                  <figcaption>
                    <strong>{g.title}</strong>
                    <span>{g.text}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
            {p.galleryNote && <p className="cs-gallery-note">{p.galleryNote}</p>}
          </section>
        )}

        {/* ===== OVERVIEW ===== */}
        <section className="cs-section">
          <span className="cs-section-eyebrow">Section 01 · Overview</span>
          <h2 className="cs-section-title">Overview</h2>
          <p className="cs-lead">{p.overviewText}</p>
          {p.facts && (
            <dl className="cs-facts">
              {p.facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {p.productCategories && (
            <>
              <h3 className="cs-subtitle">Product categories</h3>
              <ul className="cs-chips">
                {p.productCategories.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </>
          )}
          {p.overviewImg && (
            <img
              className="cs-wide"
              src={p.overviewImg}
              alt={`${p.title} — interface`}
              loading="lazy"
            />
          )}
        </section>

        {/* ===== FLOW ===== */}
        {p.flow && (
        <section className="cs-section">
          <span className="cs-section-eyebrow">Section 02 · Flow</span>
          <h2 className="cs-section-title">How it works</h2>
          <ol className="cs-flow">
            {p.flow.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </section>
        )}

        {/* ===== FEATURES (projects without a module breakdown) ===== */}
        {p.features && (
          <section className="cs-section">
            <span className="cs-section-eyebrow">Section 03 · Features</span>
            <h2 className="cs-section-title">What the app offers</h2>
            <ul className="cs-features">
              {p.features.map((f) => (
                <li key={f}>
                  <FaCheck aria-hidden="true" /> {f}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ===== MODULES ===== */}
        {p.modules && (
        <section className="cs-section">
          <span className="cs-section-eyebrow">Section 03 · Modules</span>
          <h2 className="cs-section-title">Pages and modules</h2>

          {p.modules.map((m, i) => (
            <article
              key={m.name}
              className={`cs-module ${i % 2 ? "flip" : ""} ${
                m.img ? "" : "no-img"
              }`}
            >
              <div className="cs-module-text">
                <span className="cs-module-num">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{m.name}</h3>
                <p>{m.text}</p>
              </div>
              {m.img && (
                <div className="cs-module-image">
                  <img src={m.img} alt={m.name} loading="lazy" />
                </div>
              )}
            </article>
          ))}
        </section>
        )}

        {/* ===== CLIENT CONFIDENTIALITY ===== */}
        {p.confidentiality && (
          <aside className="cs-private" aria-label="Client confidentiality">
            <FaLock className="cs-private-icon" aria-hidden="true" />
            <div>
              <span className="cs-private-label">Client confidentiality</span>
              <h2>{p.confidentiality.title}</h2>
              <p>{p.confidentiality.text}</p>
            </div>
          </aside>
        )}

        {/* ===== BOTTOM CTA ===== */}
        <section className="cs-bottom-cta">
          <h2>Want to build something like this?</h2>
          <p>Let's talk about your project — I usually reply within 24 hours.</p>
          <Link to="/contact" className="cs-bottom-btn">
            Get in Touch
          </Link>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default CaseStudy;