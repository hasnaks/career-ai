// ---------------------------------------------------------------------------
// Demo data used until the Node.js / Express backend is connected.
// Nothing in this file talks to a server. UI consumes it through
// services/careerService.js so real API responses can replace it later.
// ---------------------------------------------------------------------------

export const userProfile = {
  name: "Aarav Sharma",
  firstName: "Aarav",
  email: "aarav.sharma@example.com",
  role: "Computer Science Student",
  university: "Vellore Institute of Technology",
  graduationYear: 2027,
  location: "Bengaluru, India",
  initials: "AS",
  readiness: 78,
};

export const dashboardStats = {
  readiness: 78,
  skillsDetected: 12,
  matchedRoles: 4,
  roadmapProgress: 35,
};

export const recentAnalyses = [
  {
    id: "an_1042",
    title: "Software Engineer Resume",
    fileName: "aarav-sharma-resume.pdf",
    type: "Resume analysis",
    score: 78,
    date: "2026-12-08",
    status: "completed",
  },
  {
    id: "an_1036",
    title: "Frontend Internship Resume",
    fileName: "aarav-frontend-intern.pdf",
    type: "Resume analysis",
    score: 71,
    date: "2026-11-26",
    status: "completed",
  },
  {
    id: "an_1021",
    title: "Full Stack Skill Check",
    fileName: "skills-export.json",
    type: "Skill gap",
    score: 64,
    date: "2026-11-12",
    status: "completed",
  },
];

export const analysisResult = {
  id: "an_1042",
  fileName: "aarav-sharma-resume.pdf",
  fileSize: 284_512,
  analyzedAt: "2026-12-08T10:24:00.000Z",
  targetRole: "Full Stack Developer",
  score: 78,
  scoreBand: "Strong foundation",
  summary:
    "Your resume shows solid frontend fundamentals with real project experience. Backend depth, testing discipline and cloud deployment are the clearest opportunities to raise your profile for full-stack roles.",
  keywordMatch: { found: 24, missing: 7 },
  skills: [
    { name: "JavaScript", level: 82, category: "Language", required: true },
    { name: "React", level: 78, category: "Frontend", required: true },
    { name: "HTML/CSS", level: 86, category: "Frontend", required: true },
    { name: "Node.js", level: 64, category: "Backend", required: true },
    { name: "Express", level: 58, category: "Backend", required: true },
    { name: "MongoDB", level: 52, category: "Database", required: true },
    { name: "REST APIs", level: 68, category: "Backend", required: true },
    { name: "Git", level: 74, category: "Tooling", required: true },
    { name: "TypeScript", level: 38, category: "Language", required: false },
    { name: "SQL", level: 46, category: "Database", required: true },
  ],
  categoryScores: [
    { category: "Frontend", score: 82 },
    { category: "Backend", score: 63 },
    { category: "Database", score: 49 },
    { category: "Tooling", score: 74 },
  ],
  strengths: [
    {
      title: "Strong frontend fundamentals",
      detail: "React, JavaScript and responsive CSS are consistently demonstrated across three shipped projects.",
    },
    {
      title: "Project-led evidence",
      detail: "Each project lists measurable outcomes, which recruiters weight heavily for early-career roles.",
    },
    {
      title: "Clear technical storytelling",
      detail: "Bullets lead with the action and result rather than listing responsibilities.",
    },
  ],
  improvements: [
    {
      title: "Limited backend depth",
      detail: "Express and MongoDB appear in one project only. Add API design, auth and error-handling detail.",
    },
    {
      title: "No testing signals",
      detail: "Mention unit or integration tests, even small ones, to show quality discipline.",
    },
    {
      title: "Missing deployment context",
      detail: "Describe where projects run and how they are deployed (Vercel, Render, Docker).",
    },
  ],
  suggestions: [
    {
      title: "Quantify two more bullet points",
      detail: "Convert outcomes into numbers — response time, users served, bundle size reduced.",
      impact: "High",
    },
    {
      title: "Add a dedicated Skills section grouping",
      detail: "Group skills by Frontend, Backend, Database and Tools so parsers rank them correctly.",
      impact: "High",
    },
    {
      title: "Include one end-to-end project",
      detail: "A project with authentication, a database and deployment signals full-stack readiness.",
      impact: "Medium",
    },
    {
      title: "Trim the summary to three lines",
      detail: "Recruiters scan the top third of the page first; keep the summary tight and role-specific.",
      impact: "Medium",
    },
  ],
};

export const skillCatalog = [
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "HTML/CSS",
  "Node.js",
  "Express",
  "MongoDB",
  "SQL",
  "PostgreSQL",
  "REST APIs",
  "GraphQL",
  "Git",
  "Docker",
  "Testing",
  "AWS",
  "Python",
  "Pandas",
  "NumPy",
  "Machine Learning",
  "Deep Learning",
  "TensorFlow",
  "Scikit-learn",
  "Statistics",
  "Data Visualization",
  "Power BI",
  "Excel",
  "System Design",
  "Authentication",
  "Accessibility",
  "Performance",
  "Communication",
];

export const jobRoles = [
  {
    id: "full-stack",
    title: "Full Stack Developer",
    description:
      "Own features end to end — from React interfaces and API design to data modelling and deployment.",
    demand: "High demand",
    growth: "+18% projected growth",
    salary: "₹8–16 LPA entry",
    requiredSkills: [
      { name: "JavaScript", weight: 95 },
      { name: "React", weight: 90 },
      { name: "Node.js", weight: 90 },
      { name: "Express", weight: 85 },
      { name: "MongoDB", weight: 80 },
      { name: "REST APIs", weight: 85 },
      { name: "SQL", weight: 70 },
      { name: "Git", weight: 75 },
      { name: "TypeScript", weight: 65 },
      { name: "Testing", weight: 60 },
    ],
  },
  {
    id: "frontend",
    title: "Frontend Developer",
    description:
      "Build refined, accessible product interfaces with a strong eye for component design and performance.",
    demand: "High demand",
    growth: "+14% projected growth",
    salary: "₹6–13 LPA entry",
    requiredSkills: [
      { name: "HTML/CSS", weight: 95 },
      { name: "JavaScript", weight: 95 },
      { name: "React", weight: 95 },
      { name: "TypeScript", weight: 80 },
      { name: "Accessibility", weight: 65 },
      { name: "Performance", weight: 65 },
      { name: "Testing", weight: 60 },
      { name: "Git", weight: 70 },
    ],
  },
  {
    id: "backend",
    title: "Backend Developer",
    description:
      "Design reliable services, APIs and data models that power products at scale.",
    demand: "Steady demand",
    growth: "+12% projected growth",
    salary: "₹7–15 LPA entry",
    requiredSkills: [
      { name: "Node.js", weight: 95 },
      { name: "Express", weight: 90 },
      { name: "REST APIs", weight: 90 },
      { name: "SQL", weight: 85 },
      { name: "MongoDB", weight: 75 },
      { name: "Authentication", weight: 70 },
      { name: "Docker", weight: 65 },
      { name: "Testing", weight: 65 },
      { name: "System Design", weight: 60 },
      { name: "Git", weight: 70 },
    ],
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    description:
      "Turn raw data into decisions using SQL, Python and clear visual storytelling.",
    demand: "High demand",
    growth: "+21% projected growth",
    salary: "₹5–11 LPA entry",
    requiredSkills: [
      { name: "SQL", weight: 95 },
      { name: "Excel", weight: 80 },
      { name: "Python", weight: 80 },
      { name: "Pandas", weight: 75 },
      { name: "Statistics", weight: 75 },
      { name: "Data Visualization", weight: 80 },
      { name: "Power BI", weight: 60 },
      { name: "Communication", weight: 65 },
    ],
  },
  {
    id: "ml-engineer",
    title: "AI/ML Engineer",
    description:
      "Train, evaluate and ship machine learning models that solve real product problems.",
    demand: "Rising demand",
    growth: "+26% projected growth",
    salary: "₹9–18 LPA entry",
    requiredSkills: [
      { name: "Python", weight: 95 },
      { name: "Machine Learning", weight: 95 },
      { name: "Statistics", weight: 85 },
      { name: "Pandas", weight: 80 },
      { name: "NumPy", weight: 75 },
      { name: "Scikit-learn", weight: 75 },
      { name: "Deep Learning", weight: 65 },
      { name: "TensorFlow", weight: 60 },
      { name: "SQL", weight: 60 },
    ],
  },
];

export const learningRoadmap = {
  role: "Full Stack Developer",
  totalWeeks: 14,
  summary:
    "A focused 14-week path that closes your highest-impact gaps: backend depth, databases, testing and deployment.",
  phases: [
    {
      id: "phase-1",
      title: "Solidify JavaScript and TypeScript",
      description:
        "Tighten language fundamentals and add typed, maintainable patterns to your React work.",
      duration: "2 weeks",
      level: "Foundation",
      topics: [
        { name: "Async patterns and error handling", done: true },
        { name: "Modules, closures and scope", done: true },
        { name: "TypeScript generics and utility types", done: false },
      ],
      project: {
        title: "Typed expense tracker",
        detail: "Rebuild an existing project in TypeScript with strict mode and shared types.",
      },
    },
    {
      id: "phase-2",
      title: "Backend foundations with Node and Express",
      description:
        "Build production-shaped APIs with validation, layered structure and consistent error handling.",
      duration: "3 weeks",
      level: "Core",
      topics: [
        { name: "Express routing and middleware", done: true },
        { name: "Request validation and error contracts", done: false },
        { name: "Authentication with JWT", done: false },
        { name: "Logging and environment configuration", done: false },
      ],
      project: {
        title: "Job tracker API",
        detail: "A REST API with authentication, role-based access and pagination.",
      },
    },
    {
      id: "phase-3",
      title: "Databases and data modelling",
      description:
        "Move beyond CRUD demos: model relationships, index queries and handle migrations.",
      duration: "3 weeks",
      level: "Core",
      topics: [
        { name: "MongoDB schema design", done: false },
        { name: "SQL joins and aggregation", done: false },
        { name: "Indexing and query performance", done: false },
      ],
      project: {
        title: "Analytics dashboard backend",
        detail: "Aggregate and serve metrics from a seeded dataset with efficient queries.",
      },
    },
    {
      id: "phase-4",
      title: "Testing and quality",
      description:
        "Add a credible quality story to your resume with unit and integration tests.",
      duration: "2 weeks",
      level: "Quality",
      topics: [
        { name: "Unit testing with Jest", done: false },
        { name: "API integration tests with Supertest", done: false },
        { name: "Test-driven bug fixing", done: false },
      ],
      project: {
        title: "Test-covered API",
        detail: "Raise coverage on the job tracker API to 80% with meaningful assertions.",
      },
    },
    {
      id: "phase-5",
      title: "Deployment and portfolio",
      description:
        "Ship your work, document it well and align your resume with full-stack job descriptions.",
      duration: "4 weeks",
      level: "Launch",
      topics: [
        { name: "Docker basics and container builds", done: false },
        { name: "CI checks on pull requests", done: false },
        { name: "Deployment and environment secrets", done: false },
        { name: "Resume and portfolio rewrite", done: false },
      ],
      project: {
        title: "Deployed capstone",
        detail: "A full-stack app with auth, database, tests and a live, documented deployment.",
      },
    },
  ],
};

// Short guidance used on the skill gap and roadmap pages. Keyed by skill name.
export const skillGuides = {
  TypeScript: {
    duration: "2–3 weeks",
    resource: "TypeScript Handbook · Total TypeScript beginners course",
    why: "Most full-stack job descriptions list typed JavaScript and expect typed React components.",
  },
  Testing: {
    duration: "2 weeks",
    resource: "Jest docs · Testing Library guided examples",
    why: "Testing signals production discipline and is the most common gap in student resumes.",
  },
  Docker: {
    duration: "1–2 weeks",
    resource: "Docker 101 workshop · containerising a Node API",
    why: "Deployment confidence separates project work from production-shaped work.",
  },
  SQL: {
    duration: "3 weeks",
    resource: "SQLBolt · Mode SQL tutorial",
    why: "Relational queries and joins appear in nearly every backend and data interview.",
  },
  "System Design": {
    duration: "4 weeks",
    resource: "System Design Primer · designing a job board",
    why: "Demonstrates you can reason about scale, caching and failure before you are asked to.",
  },
  Authentication: {
    duration: "1–2 weeks",
    resource: "JWT and sessions guide · add auth to an existing API",
    why: "Auth is the fastest way to make a project look like a real product.",
  },
  MongoDB: {
    duration: "2 weeks",
    resource: "MongoDB University basics · schema design patterns",
    why: "Document modelling decisions show up in almost every MERN stack interview.",
  },
  Express: {
    duration: "2 weeks",
    resource: "Express routing guide · error-handling middleware",
    why: "Layered routes and middleware are the backbone of a maintainable backend.",
  },
  "REST APIs": {
    duration: "2 weeks",
    resource: "REST API design best practices · OpenAPI basics",
    why: "Clear resource design and status codes are evaluated in backend interviews.",
  },
  Python: {
    duration: "3–4 weeks",
    resource: "Python for Everybody · pandas official 10-minute intro",
    why: "Python is the working language for data analysis and machine learning.",
  },
  Pandas: {
    duration: "2 weeks",
    resource: "pandas user guide · Kaggle micro-course",
    why: "Most analyst take-home tasks are about cleaning and grouping real datasets.",
  },
  Statistics: {
    duration: "3 weeks",
    resource: "StatQuest fundamentals · Think Stats",
    why: "Statistical literacy is what turns charts into trustworthy conclusions.",
  },
  "Data Visualization": {
    duration: "1–2 weeks",
    resource: "Data-to-Viz catalogue · Recharts or Power BI practice",
    why: "Interviewers test whether you can choose a chart that answers the question.",
  },
  "Machine Learning": {
    duration: "4–6 weeks",
    resource: "Andrew Ng ML course · scikit-learn user guide",
    why: "Supervised learning fundamentals are expected for junior ML roles.",
  },
  "Deep Learning": {
    duration: "4 weeks",
    resource: "fast.ai Practical Deep Learning · PyTorch tutorials",
    why: "Model training beyond classical ML is how AI roles filter candidates.",
  },
  "Scikit-learn": {
    duration: "2 weeks",
    resource: "scikit-learn getting started · end-to-end pipeline tutorial",
    why: "Pipelines and evaluation metrics are the practical core of applied ML.",
  },
  "NumPy": {
    duration: "1–2 weeks",
    resource: "NumPy absolute beginner's guide",
    why: "Vectorised operations are the base layer of every ML workflow.",
  },
  "TensorFlow": {
    duration: "3–4 weeks",
    resource: "TensorFlow tutorials · Keras developer guides",
    why: "Framework familiarity shows you can ship a trained model.",
  },
  Accessibility: {
    duration: "1 week",
    resource: "WCAG 2.2 quick reference · axe DevTools practice",
    why: "Accessible interfaces are a baseline expectation in product teams.",
  },
  Performance: {
    duration: "2 weeks",
    resource: "web.dev Core Web Vitals course",
    why: "Measurable performance work strengthens frontend interviews and portfolio impact.",
  },
  "Power BI": {
    duration: "2 weeks",
    resource: "Microsoft Learn Power BI path",
    why: "Dashboard tooling is frequently required in analyst job descriptions.",
  },
  Excel: {
    duration: "1–2 weeks",
    resource: "Excel exposure: lookups, pivots and clean sheets",
    why: "Analyst tasks often start in a spreadsheet before any code is written.",
  },
  Communication: {
    duration: "Ongoing",
    resource: "Practice a five-minute findings walkthrough each week",
    why: "The ability to explain analysis clearly is a differentiator in interviews.",
  },
};

export const notifications = [
  {
    id: "n1",
    title: "Resume analysis complete",
    detail: "Software Engineer Resume scored 78/100.",
    time: "2 days ago",
    unread: true,
  },
  {
    id: "n2",
    title: "New skill gap insight",
    detail: "3 skills now block your Full Stack match.",
    time: "4 days ago",
    unread: true,
  },
  {
    id: "n3",
    title: "Roadmap phase unlocked",
    detail: "You completed the JavaScript foundation phase.",
    time: "1 week ago",
    unread: false,
  },
];
