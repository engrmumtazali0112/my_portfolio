// src/Components/Hero.js
import React from "react";
import { Link } from "react-router-dom";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { FiArrowDownRight, FiArrowUpRight } from "react-icons/fi";
import BookConsultation from "./BookConsultation";
import PortraitCard from "./PortraitCard";
import profileData from "../data/profileData";
import site from "../config/site";
import "./HeroStyle.css";

const Hero = () => {
  const { currentRole, stats, email, whatsapp, github, linkedin } = profileData;
  const whatsappUrl = `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
    site.whatsappMessage
  )}`;

  return (
    <section className="hero-section">
      <div className="hero-bg-accent" aria-hidden="true" />

      <div className="hero-container">
        {/* LEFT: Copy & CTAs */}
        <div className="hero-content">
          <p className="hero-eyebrow">Full-Stack Engineer • React • Node • Python</p>

          <h1 className="hero-heading">
            Hi, I'm <span className="hero-name">Mumtaz Ali</span>.
            <br />
            I build full-stack &amp;{" "}
            <span className="hero-nowrap">QA-verified</span> products clients can
            trust.
          </h1>

          <p className="hero-subheading">
            <strong>{currentRole.title}</strong>, working full-time at{" "}
            <strong>{currentRole.company}</strong>. 2+ years of experience across
            Pakistan, Italy, and the UAE, building with React, Node.js, Python,
            and PostgreSQL, and automating QA with Playwright.
          </p>

          <p className="hero-specialty">
            <span className="hero-specialty-label">I specialize in</span>
            <span className="hero-specialty-value">
              Full-Stack Web Apps &amp; QA Automation
            </span>
          </p>

          <div className="hero-actions">
            <Link to="/project" className="btn-primary">
              View Portfolio <FiArrowDownRight aria-hidden="true" />
            </Link>
            <Link to="/contact" className="btn-secondary">
              Contact Me <FiArrowUpRight aria-hidden="true" />
            </Link>
            <BookConsultation variant="ghost" />
          </div>

          <div className="hero-contacts">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-contact"
            >
              <span className="hero-contact-label">WhatsApp</span>
              <span className="hero-contact-value">{whatsapp}</span>
            </a>
            <a href={`mailto:${email}`} className="hero-contact">
              <span className="hero-contact-label">Email</span>
              <span className="hero-contact-value">{email}</span>
            </a>
          </div>

          <div className="hero-stats">
            {stats.map((s) => (
              <div key={s.label} className="hero-stat">
                <span className="hero-stat-value">{s.value}</span>
                <span className="hero-stat-label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: Portrait */}
        <div className="hero-visual">
          <PortraitCard alt="Mumtaz Ali working on a laptop at a desk">
            <span>Clean code. Clear communication. Reliable delivery.</span>
            <span className="hero-socials">
              <a href={github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                <FaGithub />
              </a>
              <a href={linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                <FaLinkedin />
              </a>
            </span>
          </PortraitCard>
        </div>
      </div>
    </section>
  );
};

export default Hero;
