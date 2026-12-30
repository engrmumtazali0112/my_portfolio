// src/Components/TechStrip.js
import React from "react";
import "./TechStripStyles.css";

const tech = [
  "Firebase", "REST APIs", "PostgreSQL", "MySQL", "MongoDB", "React", "Next.js",
  "Node.js", "Python", "Django", "FastAPI", "Playwright", "Docker", "CI/CD",
];

const TechStrip = () => (
  <section className="tech-strip" aria-label="Technologies I work with">
    <ul className="tech-strip-list">
      {tech.map((t) => (
        <li key={t} className="tech-strip-item">{t}</li>
      ))}
    </ul>
  </section>
);

export default TechStrip;
