// src/Components/WorkCard.js
import "./WorkCardStyles.css";
import React from "react";
import { Link } from "react-router-dom";
import { FaCheck, FaExternalLinkAlt } from "react-icons/fa";

const MAX_PILLS = 4;

const WorkCard = (props) => {
  const isExternal = /^https?:\/\//.test(props.view);
  const stack = props.stack || [];
  const gallery = props.gallery || []; // optional, cards without one are unchanged
  const visiblePills = stack.slice(0, MAX_PILLS);
  const extraCount = stack.length - MAX_PILLS;

  const CardWrapper = ({ children }) =>
    props.liveUrl ? (
      // Two links: the card opens the case study, the button opens the live site
      <div className="project-card">
        <Link
          to={props.view}
          className="project-card-cover"
          aria-label={`${props.title} case study`}
        />
        {children}
      </div>
    ) : isExternal ? (
      <a
        href={props.view}
        target="_blank"
        rel="noreferrer"
        className="project-card"
      >
        {children}
      </a>
    ) : (
      <Link to={props.view} className="project-card">
        {children}
      </Link>
    );

  return (
    <CardWrapper>
      <div className="project-card-image">
        <img
          src={props.imgsrc}
          alt={props.title}
          loading="lazy"
          style={
            props.imgPosition ? { objectPosition: props.imgPosition } : undefined
          }
        />
        {props.status && (
          <span className="project-card-status">
            <FaCheck aria-hidden="true" /> {props.status}
          </span>
        )}
        {gallery.length > 1 && (
          <span className="project-card-gallery-count">
            {gallery.length} images
          </span>
        )}
      </div>

      <div className="project-card-body">
        {/* Meta row: category · year · duration */}
        <div className="project-card-meta">
          {props.category && (
            <span className="project-card-category">{props.category}</span>
          )}
          {props.year && <span className="project-card-meta-dot">•</span>}
          {props.year && <span>{props.year}</span>}
          {props.duration && <span className="project-card-meta-dot">•</span>}
          {props.duration && <span>{props.duration}</span>}
        </div>

        <h2 className="project-title">{props.title}</h2>
        <p className="project-desc">{props.text}</p>

        {stack.length > 0 && (
          <div className="project-card-stack">
            {visiblePills.map((tech) => (
              <span key={tech} className="project-card-pill">
                {tech}
              </span>
            ))}
            {extraCount > 0 && (
              <span className="project-card-pill project-card-pill-more">
                +{extraCount} more
              </span>
            )}
          </div>
        )}

        {props.liveUrl && (
          <a
            href={props.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="project-card-live"
            aria-label={
              props.liveLabel
                ? `${props.liveLabel}: ${props.title} (opens in a new tab)`
                : `Visit the ${props.title} site (opens in a new tab)`
            }
          >
            {props.liveLabel || "Visit Site"} <FaExternalLinkAlt aria-hidden="true" />
          </a>
        )}
      </div>
    </CardWrapper>
  );
};

export default WorkCard;