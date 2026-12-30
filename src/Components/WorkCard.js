// src/Components/WorkCard.js
import "./WorkCardStyles.css";
import React from "react";
import { Link } from "react-router-dom";
import { FaGamepad } from "react-icons/fa";
import { FiArrowUpRight } from "react-icons/fi";

// Shown when a project has no icon image of its own
const FALLBACK_ICONS = { game: FaGamepad };

const WorkCard = (props) => {
  const isExternal = /^https?:\/\//.test(props.view);
  const gallery = props.gallery || [];
  const FallbackIcon = FALLBACK_ICONS[props.iconName];

  // This link's ::after covers the whole card, so a click anywhere opens it
  const exploreLabel = `Explore project: ${props.title}`;
  const exploreText = (
    <>
      Explore project <FiArrowUpRight aria-hidden="true" />
    </>
  );

  return (
    <article className="project-card">
      <div className="project-card-image">
        {props.imgsrc ? (
          <img
            src={props.imgsrc}
            alt=""
            loading="lazy"
            style={
              props.imgPosition ? { objectPosition: props.imgPosition } : undefined
            }
          />
        ) : (
          <span className="project-card-textcover" aria-hidden="true">
            {props.title}
          </span>
        )}
        <span className="project-card-arrow" aria-hidden="true">
          <FiArrowUpRight />
        </span>
        {gallery.length > 1 && (
          <span className="project-card-gallery-count">
            {gallery.length} images
          </span>
        )}
      </div>

      <div className="project-card-body">
        <div className="project-card-meta">
          {props.icon && (
            <img className="project-card-icon" src={props.icon} alt="" loading="lazy" />
          )}
          {!props.icon && FallbackIcon && (
            <span className="project-card-icon">
              <FallbackIcon aria-hidden="true" />
            </span>
          )}
          {props.category && (
            <span className="project-card-category">{props.category}</span>
          )}
        </div>

        {props.status && (
          <span className="project-card-status">{props.status}</span>
        )}

        <h2 className="project-title">{props.title}</h2>
        <p className="project-desc">{props.text}</p>

        <div className="project-card-links">
          {isExternal ? (
            <a
              href={props.view}
              target="_blank"
              rel="noopener noreferrer"
              className="project-card-explore"
              aria-label={`${exploreLabel} (opens in a new tab)`}
            >
              {exploreText}
            </a>
          ) : (
            <Link
              to={props.view}
              className="project-card-explore"
              aria-label={exploreLabel}
            >
              {exploreText}
            </Link>
          )}

          {props.liveUrl && (
            <a
              href={props.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="project-card-live"
              aria-label={`${props.liveLabel || "Visit Site"}: ${props.title} (opens in a new tab)`}
            >
              {props.liveLabel || "Visit Site"} <FiArrowUpRight aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
};

export default WorkCard;
