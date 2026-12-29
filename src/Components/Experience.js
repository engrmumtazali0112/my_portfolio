// src/Components/Experience.js
import React from 'react';
import './ExperienceStyles.css';

const Experience = () => {
  const experiences = [
    {
      company: "True Blue Bio (Private) Limited",
      role: "Full Stack QA Engineer / Full Stack Developer",
      period: "April 2026 – Present",
      location: "Rawalpindi, Pakistan",
      type: "Full-time",
      description: "Building and maintaining full-stack web and mobile applications for the IT Department's production systems.",
      achievements: [
        "Developed Node.js/Express APIs, React.js frontends, and PostgreSQL databases for production systems",
        "Owned end-to-end feature delivery including Stripe, SMTP, and Microsoft Teams integrations",
        "Implemented JWT authentication and a 21-permission role-based access control system",
        "Collaborated with cross-functional teams using Git, Docker, and GitHub Actions CI/CD"
      ],
      icon: "💼",
      color: "from-blue-500 to-cyan-500"
    },
    {
      company: "Wonder Crafts",
      role: "Full Stack AI/ML Developer",
      period: "November 2025 – March 2026",
      location: "Lahore, Pakistan",
      type: "Full-time",
      description: "Integrated AI and machine learning features into production web workflows.",
      achievements: [
        "Built scalable web applications and production-ready RESTful APIs using Django, FastAPI, and React.js",
        "Integrated AI/ML features into production workflows",
        "Implemented robust authentication, authorization, and data validation",
        "Delivered high-quality features on tight timelines with cross-functional teams"
      ],
      icon: "🤖",
      color: "from-purple-500 to-pink-500"
    },
    {
      company: "Virevo S.r.l.",
      role: "Full Stack Developer",
      period: "December 2024 – August 2025",
      location: "Italy (Remote)",
      type: "Full-time (Remote)",
      description: "Delivered international client projects with Django, FastAPI, React.js, and Next.js.",
      achievements: [
        "Built international client projects using Django, FastAPI, React.js, and Next.js with AWS deployments and Docker containerization",
        "Delivered high-performance, scalable full-stack solutions collaborating with Italian and international stakeholders across time zones",
        "Received Certificate of Appreciation for exceptional Full-Stack Development within 8 months of joining"
      ],
      icon: "🚀",
      color: "from-green-500 to-teal-500"
    }
  ];

  const education = [
    {
      degree: "Bachelor of Science in Computer Software Engineering",
      institution: "University of Engineering and Technology, Mardan",
      period: "2021 – 2025",
      location: "Mardan, Pakistan",
      icon: "🎓",
      highlights: [
        "CGPA: 3.42/4.0",
        "Focus on Software Engineering, AI/ML, and Full-Stack Development",
        "Participated in programming competitions and tech communities"
      ]
    }
  ];

  return (
    <div className="experience-section">
      <div className="experience-container">
        {/* Work Experience */}
        <div className="experience-header">
          <div className="section-badge-exp">
            <span className="badge-dot"></span>
            Career Journey
          </div>
          <h2 className="experience-title">
            Work <span className="gradient-text">Experience</span>
          </h2>
          <p className="experience-subtitle">
            Building expertise through hands-on development
          </p>
        </div>

        <div className="timeline">
          {experiences.map((exp, index) => (
            <div key={index} className="timeline-item">
              <div className="timeline-marker">
                <div className={`marker-icon bg-gradient-to-br ${exp.color}`}>
                  {exp.icon}
                </div>
                {index !== experiences.length - 1 && <div className="timeline-line"></div>}
              </div>
              
              <div className="timeline-content">
                <div className="experience-card">
                  <div className="card-header">
                    <div className="header-left">
                      <h3 className="company-name">{exp.company}</h3>
                      <h4 className="role-name">{exp.role}</h4>
                    </div>
                    <div className="header-right">
                      <span className="period-badge">{exp.period}</span>
                      <span className="type-badge">{exp.type}</span>
                    </div>
                  </div>
                  
                  <p className="location">📍 {exp.location}</p>
                  <p className="description">{exp.description}</p>
                  
                  <div className="achievements">
                    <h5>Key Achievements:</h5>
                    <ul>
                      {exp.achievements.map((achievement, i) => (
                        <li key={i}>{achievement}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Education */}
        <div className="education-section">
          <div className="section-header">
            <div className="section-badge-exp">
              <span className="badge-dot"></span>
              Academic Background
            </div>
            <h2 className="section-title">
              <span className="gradient-text">Education</span>
            </h2>
          </div>

          <div className="education-grid">
            {education.map((edu, index) => (
              <div key={index} className="education-card">
                <div className="edu-icon">{edu.icon}</div>
                <h3 className="degree">{edu.degree}</h3>
                <h4 className="institution">{edu.institution}</h4>
                <div className="edu-info">
                  <span className="edu-period">{edu.period}</span>
                  <span className="edu-location">📍 {edu.location}</span>
                </div>
                <ul className="highlights">
                  {edu.highlights.map((highlight, i) => (
                    <li key={i}>{highlight}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Experience;