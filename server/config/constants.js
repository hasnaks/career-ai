/**
 * Shared constants. The skill catalog is the single source of truth for
 * resume extraction and matching. It mirrors the names used by the frontend
 * (src/services/mockData.js) so the two sides speak the same language.
 */

const SKILL_CATALOG = [
  { name: "JavaScript", category: "Language", aliases: ["javascript", "js", "es6", "ecmascript"] },
  { name: "TypeScript", category: "Language", aliases: ["typescript", "ts"] },
  { name: "Python", category: "Language", aliases: ["python", "py"] },
  { name: "React", category: "Frontend", aliases: ["react", "react.js", "reactjs"] },
  { name: "Next.js", category: "Frontend", aliases: ["next.js", "nextjs", "next js"] },
  { name: "HTML/CSS", category: "Frontend", aliases: ["html", "css", "html5", "css3", "sass", "tailwind", "responsive design"] },
  { name: "Accessibility", category: "Frontend", aliases: ["accessibility", "a11y", "wcag"] },
  { name: "Performance", category: "Frontend", aliases: ["web performance", "core web vitals", "lighthouse", "performance optimization"] },
  { name: "Node.js", category: "Backend", aliases: ["node.js", "nodejs", "node js", "node"] },
  { name: "Express", category: "Backend", aliases: ["express", "express.js", "expressjs"] },
  { name: "REST APIs", category: "Backend", aliases: ["rest api", "restful", "rest apis", "api design", "apis"] },
  { name: "GraphQL", category: "Backend", aliases: ["graphql", "apollo"] },
  { name: "Authentication", category: "Backend", aliases: ["authentication", "authorization", "jwt", "oauth", "passport", "rbac"] },
  { name: "System Design", category: "Backend", aliases: ["system design", "distributed systems", "microservices", "scalability"] },
  { name: "MongoDB", category: "Database", aliases: ["mongodb", "mongo", "mongoose", "nosql"] },
  { name: "SQL", category: "Database", aliases: ["sql", "mysql", "sqlite", "joins", "relational database"] },
  { name: "PostgreSQL", category: "Database", aliases: ["postgresql", "postgres"] },
  { name: "Git", category: "Tooling", aliases: ["git", "github", "gitlab", "version control"] },
  { name: "Docker", category: "Tooling", aliases: ["docker", "container", "containers", "kubernetes", "k8s"] },
  { name: "Testing", category: "Tooling", aliases: ["testing", "unit test", "unit tests", "jest", "vitest", "mocha", "pytest", "supertest", "junit"] },
  { name: "AWS", category: "Cloud", aliases: ["aws", "amazon web services", "s3", "ec2", "lambda", "cloud"] },
  { name: "Machine Learning", category: "Data", aliases: ["machine learning", "ml", "supervised learning", "model training"] },
  { name: "Deep Learning", category: "Data", aliases: ["deep learning", "neural network", "neural networks", "cnn", "rnn", "transformer"] },
  { name: "TensorFlow", category: "Data", aliases: ["tensorflow", "keras"] },
  { name: "Scikit-learn", category: "Data", aliases: ["scikit-learn", "scikit learn", "sklearn"] },
  { name: "Pandas", category: "Data", aliases: ["pandas"] },
  { name: "NumPy", category: "Data", aliases: ["numpy"] },
  { name: "Statistics", category: "Data", aliases: ["statistics", "statistical", "hypothesis testing", "regression analysis"] },
  { name: "Data Visualization", category: "Data", aliases: ["data visualization", "visualization", "matplotlib", "seaborn", "charts"] },
  { name: "Power BI", category: "Data", aliases: ["power bi", "powerbi", "tableau"] },
  { name: "Excel", category: "Data", aliases: ["excel", "spreadsheet", "pivot table"] },
  { name: "Communication", category: "Soft skill", aliases: ["communication", "presentation", "stakeholder", "teamwork", "collaboration"] },
];

const SKILL_BY_NAME = new Map(SKILL_CATALOG.map((skill) => [skill.name.toLowerCase(), skill]));

const CATEGORY_ORDER = ["Language", "Frontend", "Backend", "Database", "Tooling", "Cloud", "Data", "Soft skill"];

const DEFAULT_TARGET_ROLE = "Full Stack Developer";

const ANALYSIS_SOURCE = { RULES: "rules", AI: "ai" };

const ANALYSIS_NOTICE =
  "Rule-based analysis: computed from the text of your PDF with keyword and structure rules. No AI model was used.";

const ACTIVITY_TYPES = ["resume", "skills", "career", "content", "account", "issue", "feedback", "recommendation"];

const FEEDBACK_TYPES = ["Feedback", "Rating", "Issue"];
const FEEDBACK_STATUSES = ["Open", "In review", "Resolved"];

const ROLE_STATUSES = ["Published", "Draft"];
const USER_STATUSES = ["active", "inactive", "pending"];

module.exports = {
  SKILL_CATALOG,
  SKILL_BY_NAME,
  CATEGORY_ORDER,
  DEFAULT_TARGET_ROLE,
  ANALYSIS_SOURCE,
  ANALYSIS_NOTICE,
  ACTIVITY_TYPES,
  FEEDBACK_TYPES,
  FEEDBACK_STATUSES,
  ROLE_STATUSES,
  USER_STATUSES,
};
