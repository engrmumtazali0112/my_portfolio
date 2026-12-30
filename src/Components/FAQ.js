// src/Components/FAQ.js
import React, { useId, useState } from "react";
import { Link } from "react-router-dom";
import { FiMinus, FiPlus } from "react-icons/fi";
import { BOONDOCKS_PLAY_URL } from "./WorkCardData";
import "./FAQ.css";

const FAQS = [
  {
    q: "Can you fix an existing Android or Flutter app?",
    a: "Yes. Send me the code, or access to it, and a short description of the problem. I review the project first, then tell you what I would fix, what it affects and how long it should take.",
  },
  {
    q: "Can you build a complete mobile app from scratch?",
    a: "Yes. I build cross-platform Flutter apps for Android and iOS, along with the backend, admin panel and API they need, and I can take them through to store release.",
  },
  {
    q: "Do you work with Jetpack Compose and Firebase?",
    a: "Firebase is part of my usual mobile stack, mainly for sign-in and push notifications. Most of my app work is in Flutter. For a native Jetpack Compose project, share the codebase or the scope and I'll tell you whether I'm the right fit before you commit.",
  },
  {
    q: "What should I send for a quote?",
    a: "A short description of the app, the platforms you need, the main screens or features, any designs or reference apps, and your deadline and budget range. For an existing app, include the store link and tell me whether you have the source code.",
  },
  {
    q: "Is QR Craft Studio available for acquisition?",
    a: "Acquisition terms aren't published on this site. Contact me and I'll confirm in writing whether it is available and what a transfer would include.",
  },
  {
    q: "Can I see QR Craft Studio before requesting a quote?",
    a: "There is no public demo on this site. Ask through the contact page and I'll tell you what can be shown before you decide anything.",
  },
  {
    q: "Has QR Craft Studio been released on Google Play?",
    a: "I don't list it as released here. An app is only marked as live on this site when it has a public Google Play listing I can link to.",
  },
  {
    q: "Are client app source codes public on GitHub?",
    a: "No. Client source code and internal repositories stay private. The case studies here show public features and app visuals only, never credentials, unpublished documents or developer account details.",
  },
  {
    q: "Which apps are actually live on Google Play?",
    a: (
      <>
        Of the Android case studies here,{" "}
        <a href={BOONDOCKS_PLAY_URL} target="_blank" rel="noopener noreferrer">
          Boondocks Restaurants
        </a>{" "}
        has a public Google Play listing. Any other app is marked as live only once its listing can be linked.
      </>
    ),
  },
  {
    q: "Can QR Craft Studio be white-labelled or rebranded?",
    a: "That depends on the licensing terms, which I confirm case by case. Tell me the name, branding and changes you have in mind and I'll reply with what is possible.",
  },
  {
    q: "Do you create first-app Play Store-ready Android projects for new developer accounts?",
    a: "Yes. I can prepare the app, the signed build and the listing assets. Google requires personal accounts created after 13 November 2023 to run a closed test with at least 12 testers for 14 days in a row before applying for production access, so plan for that time.",
  },
  {
    q: "What is included in the Play Store-ready application package?",
    a: "Typically a signed Android App Bundle, the app icon, feature graphic, screenshots, the store title and descriptions, and a privacy policy. The exact list, including whether source code is handed over, is agreed in your quote.",
  },
  {
    q: "Do you also provide a website with an app privacy policy?",
    a: "Yes. I can build a simple website or landing page that hosts the privacy policy at a public link you can use in Play Console. You should review the policy, and take legal advice if your app handles sensitive data.",
  },
  {
    q: "Can you deliver the full Play Console asset package with app reskin or redesign?",
    a: "Yes. A reskin or redesign can include new branding, updated screens and a matching set of store graphics and listing text. You need to own the app or have the right to rebrand it.",
  },
  {
    q: "Do you guarantee an app will be approved by Google Play?",
    a: "No. Google controls approval, and nobody else can guarantee it. I deliver builds and assets prepared to follow Google Play's policies.",
  },
];

const FAQ = ({ headingLevel: Heading = "h2" }) => {
  const [openIndex, setOpenIndex] = useState(null); // one answer open at a time
  const baseId = useId();

  return (
    <section className="faq-section" aria-labelledby={`${baseId}-title`}>
      <div className="faq-wrap">
        <span className="faq-eyebrow">FAQ</span>
        <Heading className="faq-title" id={`${baseId}-title`}>
          Before you <span>start a project.</span>
        </Heading>

        <div className="faq-grid">
          {FAQS.map(({ q, a }, i) => {
            const isOpen = openIndex === i;
            const panelId = `${baseId}-panel-${i}`;
            return (
              <div key={q} className={`faq-card${isOpen ? " is-open" : ""}`}>
                <h3 className="faq-question">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : i)}
                  >
                    <span>{q}</span>
                    {isOpen ? (
                      <FiMinus className="faq-icon" aria-hidden="true" />
                    ) : (
                      <FiPlus className="faq-icon" aria-hidden="true" />
                    )}
                  </button>
                </h3>
                <div className="faq-panel" id={panelId}>
                  <div className="faq-panel-inner">
                    <p>{a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="faq-more">
          Something else? <Link to="/contact">Ask me directly</Link>
        </p>
      </div>
    </section>
  );
};

export default FAQ;
