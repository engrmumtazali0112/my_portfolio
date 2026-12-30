// src/data/profileData.js
// Single source of truth for portfolio content — sourced from the
// Full Stack AI/ML Developer master profile. Update here, not in components.

const profileData = {
  name: "Mumtaz Ali",
  title: "Full Stack QA Engineer / Full Stack Developer",
  currentRole: {
    title: "Full Stack QA Engineer / Full Stack Developer",
    company: "True Blue Bio (Private) Limited",
    place: "Rawalpindi, Pakistan",
    type: "Full-Time",
    period: "April 2026 – Present",
  },
  location: "Lahore, Pakistan",
  status: "open to freelance, collaborations, and select opportunities",
  email: "engrmumtazali01@gmail.com",
  phone: "+92 337 0690080",
  whatsapp: "+92 347 6338292",
  linkedin: "https://linkedin.com/in/mumtazali12",
  github: "https://github.com/engrmumtazali0112",

  terminalLines: [
    { cmd: "whoami", out: "Mumtaz Ali — Full Stack QA Engineer / Full Stack Developer" },
    { cmd: "status", out: "open to freelance & collaborations · Lahore, PK · remote-friendly" },
    { cmd: "uptime --prod", out: "99.9% · 500+ req/day in production" },
  ],

  heroTagline:
    "I build and test scalable web apps, production-grade APIs, and AI-powered systems — for local and international clients.",

  stats: [
    { value: "2+", label: "Years Experience" },
    { value: "22+", label: "Projects Shipped" },
    { value: "4", label: "Companies Served" },
    { value: "99.9%", label: "Prod Uptime" },
  ],

  about:
    "Full Stack QA Engineer / Full Stack Developer working full-time at True Blue Bio (Private) Limited " +
    "in Rawalpindi, with 2+ years of experience across Pakistan, Italy, and UAE clients. Builds with " +
    "JavaScript/TypeScript, React.js, Next.js, Node.js/Express, and Python (Django, FastAPI) on PostgreSQL, " +
    "MySQL, and MongoDB. Tests with Playwright (TypeScript), Selenium WebDriver, Cypress, Jest, and Postman, " +
    "covering manual and automated testing, RBAC and multi-tenant security validation, and CI/CD with " +
    "GitHub Actions and Docker. Uses Claude (API, MCP integration) for AI-assisted development, with review " +
    "and validation of AI-generated code. Previously at Wonder Crafts and Virevo S.r.l. (Italy), with a " +
    "Certificate of Appreciation from each.",

  skills: [
    {
      category: "Languages",
      items: ["Python", "JavaScript (ES6+)", "TypeScript", "SQL"],
    },
    {
      category: "Backend",
      items: ["Django", "Django REST Framework", "Flask", "FastAPI", "Node.js", "Express.js"],
    },
    {
      category: "Frontend",
      items: ["React.js", "Next.js", "Tailwind CSS", "HTML5 / CSS3"],
    },
    {
      category: "QA & Testing",
      items: ["Playwright (TypeScript)", "Selenium WebDriver", "Cypress", "Jest", "Postman / API testing", "Manual testing", "RBAC & multi-tenant security validation"],
    },
    {
      category: "AI-Assisted Development",
      items: ["Claude API", "MCP integration", "Review & validation of AI-generated code"],
    },
    {
      category: "AI / ML",
      items: ["PyTorch", "TensorFlow", "LangChain", "LlamaIndex", "Hugging Face", "RAG pipelines"],
    },
    {
      category: "Vision & NLP",
      items: ["OpenCV", "YOLO v5/v8", "EasyOCR", "spaCy", "NLTK"],
    },
    {
      category: "Data & Vector DBs",
      items: ["PostgreSQL", "MongoDB", "MySQL", "Redis", "Pinecone", "FAISS", "Chroma"],
    },
    {
      category: "DevOps & Cloud",
      items: ["Docker", "GitHub Actions", "AWS (EC2, S3, Lambda)", "GCP"],
    },
  ],

  experience: [
    {
      id: "e4b7d2",
      date: "April 2026 – Present",
      role: "Full Stack QA Engineer / Full Stack Developer",
      company: "True Blue Bio (Private) Limited",
      place: "Rawalpindi, Pakistan",
      points: [
        "Developed Node.js/Express APIs, React.js frontends, and PostgreSQL databases for production systems",
        "Owned end-to-end feature delivery including Stripe, SMTP, and Microsoft Teams integrations",
        "Implemented JWT authentication and a 21-permission role-based access control system",
        "Collaborated with cross-functional teams using Git, Docker, and GitHub Actions CI/CD",
      ],
    },
    {
      id: "a3f9c1",
      date: "November 2025 – March 2026",
      role: "Full Stack AI/ML Developer",
      company: "Wonder Crafts",
      place: "Lahore, Pakistan",
      points: [
        "Built scalable web applications and production-ready RESTful APIs using Django, FastAPI, and React.js",
        "Integrated AI/ML features into production workflows",
        "Implemented robust authentication, authorization, and data validation",
        "Delivered high-quality features on tight timelines with cross-functional teams",
      ],
    },
    {
      id: "7e21bd",
      date: "December 2024 – August 2025",
      role: "Full Stack Developer",
      company: "Virevo S.r.l.",
      place: "Italy (Remote)",
      points: [
        "Built international client projects using Django, FastAPI, React.js, and Next.js with AWS deployments and Docker containerization",
        "Delivered high-performance, scalable full-stack solutions collaborating with Italian and international stakeholders across time zones",
        "Received Certificate of Appreciation for exceptional Full-Stack Development within 8 months of joining",
      ],
    },
  ],

  achievements: [
    "Reduced fire-hazard incident response time by ~3 hours per cycle via a real-time notification system serving 2,500+ residents.",
    "Optimized API infrastructure to process 500+ daily transactions at 99.9% uptime, saving ~$2,400/year in server retry costs.",
    "Awarded Certificate of Appreciation at Virevo S.r.l. (Italy) within 8 months of joining.",
    "Awarded Certificate of Appreciation at Wonder Crafts by CTO Bilal Saeed.",
  ],

  // NOTE: verified against official transcript (Reg. No. 21MDBCS124) — CGPA is 2.51/4.0.
  education: {
    degree: "BS Computer Science",
    school: "University of Engineering & Technology, Mardan",
    detail: "CGPA 2.51 / 4.0 · 2021 – 2025",
  },
  academicTimeline: [
    {
      id: "bscs25",
      tag: "Bachelor's",
      date: "2021 — 2025",
      title: "BS Computer Science",
      school: "University of Engineering & Technology, Mardan",
      detail: "CGPA 2.51 / 4.0 · 131 credit hours completed",
    },
    {
      id: "hssc21",
      tag: "HSSC",
      date: "2019 — 2021",
      title: "Intermediate (Pre-Engineering)",
      school: "Govt. Post Graduate College, Mardan",
      detail: "632 / 1100 marks (57.5%) · BISE Mardan",
    },
    {
      id: "ssc19",
      tag: "SSC",
      date: "2017 — 2019",
      title: "Matriculation (Science)",
      school: "Govt. Higher Secondary School, Mian Khan, Mardan",
      detail: "912 / 1100 marks (82.9%) · BISE Mardan",
    },
  ],

  certifications: [
    "Wonder Crafts — Certificate of Appreciation",
    "Virevo S.r.l. — Certificate of Appreciation",
    "Axaura Tech — Certificate of Achievement",
    "PythonWebDevPro — Flask, Django, HTML/CSS/Bootstrap",
    "DEN Coding Cup — Certificate ID: DENP1942",
  ],
};

export default profileData;