// src/Components/PortraitCard.js
// Framed portrait with floating badges. Used by the Home hero and the About card.
import React from "react";
import ProfilePicture from "./ProfilePicture";
import "./PortraitCardStyles.css";

const techBadges = [
  { label: "Next.js", position: "top-right" },
  { label: "React.js", position: "mid-left" },
  { label: "Node.js", position: "upper-right" },
  { label: "Python", position: "mid-right" },
  { label: "QA + Full-Stack", position: "bottom-left" },
];

const PortraitCard = ({ alt, compact = false, children }) => (
  <figure className={`portrait-card ${compact ? "portrait-compact" : ""}`}>
    <div className="portrait-frame">
      <ProfilePicture className="portrait-img" alt={alt} />

      <span className="portrait-badge portrait-top-left">Full Stack</span>
      {!compact &&
        techBadges.map((b) => (
          <span key={b.label} className={`portrait-badge portrait-${b.position}`}>
            {b.label}
          </span>
        ))}
      <span className="portrait-badge portrait-status">
        <span className="portrait-status-dot" aria-hidden="true" />
        Available for select projects
      </span>
    </div>

    {children && <figcaption className="portrait-caption">{children}</figcaption>}
  </figure>
);

export default PortraitCard;
