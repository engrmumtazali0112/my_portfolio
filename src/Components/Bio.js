// src/Components/Bio.js
import React from "react";
import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import profileData from "../data/profileData";
import "./BioStyle.css";

const Bio = () => {
  const { currentRole, stats } = profileData;

  return (
    <section className="bio-section">
      <div className="bio-container">
        <div className="bio-grid">
          <div className="bio-left">
            <span className="section-eyebrow">{"// About me"}</span>
            <h2 className="section-title">
              A short introduction to <span className="accent">who I am</span> and
              what I do.
            </h2>

            <div className="bio-role">
              <span className="bio-role-label">
                <span className="bio-role-dot" aria-hidden="true" />
                Current role · {currentRole.type}
              </span>
              <span className="bio-role-title">{currentRole.title}</span>
              <span className="bio-role-company">{currentRole.company}</span>
              <span className="bio-role-meta">
                {currentRole.place} · {currentRole.period}
              </span>
            </div>
          </div>

          <div className="bio-right">
            <p className="bio-text bio-text-lead">
              I'm <strong>Mumtaz Ali</strong>, a {currentRole.title} working
              full-time at <strong>{currentRole.company}</strong>. I bring{" "}
              <strong>2+ years</strong> of experience with clients across
              Pakistan, Italy, and the UAE. Before this I worked at Wonder
              Crafts and at Virevo S.r.l. in Italy, and earned a Certificate of
              Appreciation from each.
            </p>
            <p className="bio-text">
              I build features and I test them. I develop with{" "}
              <strong>JavaScript/TypeScript</strong> (React.js, Next.js,
              Node.js/Express) and <strong>Python</strong> (Django, FastAPI) on
              PostgreSQL, MySQL, and MongoDB. I test with{" "}
              <strong>Playwright</strong>, Selenium, Cypress, Jest, and Postman,
              including role-based access and multi-tenant security checks, and
              automate releases with GitHub Actions and Docker. I also use
              Claude (API and MCP) to work faster, and I review and validate the
              AI-generated code.
            </p>

            <Link to="/about" className="bio-link">
              Read my full story <FaArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="bio-stats">
          {stats.map((s) => (
            <div key={s.label} className="bio-stat">
              <span className="bio-stat-value">{s.value}</span>
              <span className="bio-stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Bio;