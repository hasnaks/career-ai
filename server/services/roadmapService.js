const { SKILL_BY_NAME } = require("../config/constants");

/**
 * Curated starter resources. These are sample links, clearly marked as such.
 * Admin-created resources in MongoDB take priority when they exist.
 */
const SKILL_GUIDES = {
  TypeScript: {
    duration: "2–3 weeks",
    resource: { title: "TypeScript Handbook", type: "Guide", duration: "3 hours", url: "https://www.typescriptlang.org/docs/handbook/" },
  },
  Testing: {
    duration: "2 weeks",
    resource: { title: "Jest documentation", type: "Guide", duration: "2 hours", url: "https://jestjs.io/docs/getting-started" },
  },
  Docker: {
    duration: "1–2 weeks",
    resource: { title: "Docker get started", type: "Guide", duration: "4 hours", url: "https://docs.docker.com/get-started/" },
  },
  SQL: {
    duration: "3 weeks",
    resource: { title: "SQLBolt interactive lessons", type: "Practice set", duration: "6 hours", url: "https://sqlbolt.com/" },
  },
  "System Design": {
    duration: "4 weeks",
    resource: { title: "System Design Primer", type: "Guide", duration: "10 hours", url: "https://github.com/donnemartin/system-design-primer" },
  },
  Authentication: {
    duration: "1–2 weeks",
    resource: { title: "JWT introduction", type: "Guide", duration: "1 hour", url: "https://jwt.io/introduction" },
  },
  MongoDB: {
    duration: "2 weeks",
    resource: { title: "MongoDB University basics", type: "Course", duration: "6 hours", url: "https://learn.mongodb.com/" },
  },
  Express: {
    duration: "2 weeks",
    resource: { title: "Express routing guide", type: "Guide", duration: "2 hours", url: "https://expressjs.com/en/guide/routing.html" },
  },
  "REST APIs": {
    duration: "2 weeks",
    resource: { title: "REST API design best practices", type: "Guide", duration: "2 hours", url: "https://restfulapi.net/" },
  },
  Python: {
    duration: "3–4 weeks",
    resource: { title: "Python for Everybody", type: "Course", duration: "8 hours", url: "https://www.py4e.com/" },
  },
  Pandas: {
    duration: "2 weeks",
    resource: { title: "pandas user guide", type: "Guide", duration: "5 hours", url: "https://pandas.pydata.org/docs/user_guide/" },
  },
  Statistics: {
    duration: "3 weeks",
    resource: { title: "StatQuest fundamentals", type: "Course", duration: "6 hours", url: "https://statquest.org/" },
  },
  "Data Visualization": {
    duration: "1–2 weeks",
    resource: { title: "Data-to-Viz catalogue", type: "Guide", duration: "2 hours", url: "https://www.data-to-viz.com/" },
  },
  "Machine Learning": {
    duration: "4–6 weeks",
    resource: { title: "scikit-learn user guide", type: "Guide", duration: "8 hours", url: "https://scikit-learn.org/stable/user_guide.html" },
  },
  "Deep Learning": {
    duration: "4 weeks",
    resource: { title: "Practical Deep Learning for Coders", type: "Course", duration: "12 hours", url: "https://course.fast.ai/" },
  },
  "Scikit-learn": {
    duration: "2 weeks",
    resource: { title: "scikit-learn getting started", type: "Guide", duration: "4 hours", url: "https://scikit-learn.org/stable/getting_started.html" },
  },
  NumPy: {
    duration: "1–2 weeks",
    resource: { title: "NumPy absolute beginner's guide", type: "Guide", duration: "2 hours", url: "https://numpy.org/doc/stable/user/absolute_beginners.html" },
  },
  TensorFlow: {
    duration: "3–4 weeks",
    resource: { title: "TensorFlow tutorials", type: "Course", duration: "8 hours", url: "https://www.tensorflow.org/tutorials" },
  },
  Accessibility: {
    duration: "1 week",
    resource: { title: "WCAG 2.2 quick reference", type: "Guide", duration: "2 hours", url: "https://www.w3.org/WAI/WCAG22/quickref/" },
  },
  Performance: {
    duration: "2 weeks",
    resource: { title: "Core Web Vitals course", type: "Course", duration: "3 hours", url: "https://web.dev/learn-core-web-vitals/" },
  },
  "Power BI": {
    duration: "2 weeks",
    resource: { title: "Microsoft Learn Power BI path", type: "Course", duration: "6 hours", url: "https://learn.microsoft.com/en-us/training/powerplatform/power-bi" },
  },
  Excel: {
    duration: "1–2 weeks",
    resource: { title: "Excel lookups and pivot tables", type: "Practice set", duration: "3 hours", url: "" },
  },
  Communication: {
    duration: "Ongoing",
    resource: { title: "Practice a five-minute findings walkthrough each week", type: "Practice set", duration: "Ongoing", url: "" },
  },
};

const PROJECT_IDEAS = {
  Backend: {
    title: "Job tracker API",
    detail: "Build a REST API with JWT authentication, validation, pagination and tests.",
  },
  Frontend: {
    title: "Accessible dashboard",
    detail: "Build a responsive dashboard with keyboard navigation and a measured Lighthouse score.",
  },
  Database: {
    title: "Analytics data model",
    detail: "Model users, events and reports in MongoDB or SQL and write aggregation queries.",
  },
  Data: {
    title: "End-to-end data report",
    detail: "Clean a public dataset, analyse it and present three findings with charts.",
  },
  Tooling: {
    title: "Containerised deployment",
    detail: "Dockerise a small service, add CI checks and deploy it to a free host.",
  },
  Cloud: {
    title: "Deployed mini product",
    detail: "Deploy a full-stack app with environment secrets and a documented runbook.",
  },
  Language: {
    title: "Typed rebuild",
    detail: "Rebuild an existing project in TypeScript with strict mode and shared types.",
  },
};

function guideFor(skillName, resourceDocs = []) {
  const curated = SKILL_GUIDES[skillName];
  const dbResource = resourceDocs.find(
    (item) => String(item.skill || "").toLowerCase() === skillName.toLowerCase()
  );
  const resource = dbResource
    ? {
        title: dbResource.title,
        type: dbResource.type,
        duration: dbResource.duration,
        url: dbResource.url || "",
      }
    : curated?.resource || {
        title: "Official documentation and a small project",
        type: "Guide",
        duration: "Self-paced",
        url: "",
      };

  return {
    duration: curated?.duration || "Self-paced",
    resource,
    why: "This skill is required by the target role and is not on your resume yet.",
  };
}

function chunk(items, size) {
  const chunks = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}

/**
 * Build a roadmap from the skills a student is missing.
 * Output matches the frontend roadmap shape: phases[].topics[{name, done}].
 */
function buildRoadmap({ role, missingSkills = [], missingDetails = [], resources = [] }) {
  const details = missingDetails.length
    ? missingDetails
    : missingSkills.map((name) => ({ name, weight: 60, priority: "Important" }));

  const sorted = [...details].sort((a, b) => b.weight - a.weight);
  const critical = sorted.filter((item) => item.priority === "Critical");
  const rest = sorted.filter((item) => item.priority !== "Critical");

  const phases = [];
  const pushPhase = (phase) => phases.push({ id: `phase-${phases.length + 1}`, ...phase });

  if (critical.length) {
    pushPhase({
      title: "Close your highest-priority gaps",
      description: "These skills carry the most weight for the target role. Start here.",
      duration: `${Math.max(2, Math.ceil(critical.length * 1.5))} weeks`,
      level: "Foundation",
      topics: critical.map((item) => ({
        name: item.name,
        done: false,
        resource: guideFor(item.name, resources),
      })),
      project: PROJECT_IDEAS[SKILL_BY_NAME.get(critical[0].name.toLowerCase())?.category] || PROJECT_IDEAS.Backend,
    });
  }

  for (const group of chunk(rest, 3)) {
    const category = SKILL_BY_NAME.get(group[0].name.toLowerCase())?.category || "Core";
    pushPhase({
      title: group.length === 1 ? `Build depth in ${group[0].name}` : `Build depth in ${category.toLowerCase()} skills`,
      description: "Learn the basics, then use each skill in a small task so it counts as evidence.",
      duration: `${Math.max(2, group.length * 2)} weeks`,
      level: "Core",
      topics: group.map((item) => ({
        name: item.name,
        done: false,
        resource: guideFor(item.name, resources),
      })),
      project: PROJECT_IDEAS[category] || PROJECT_IDEAS.Backend,
    });
  }

  pushPhase({
    title: "Prove it with one end-to-end project",
    description: "Combine the new skills into one project you can describe in an interview.",
    duration: "3 weeks",
    level: "Applied",
    topics: [
      { name: "Write a one-paragraph project brief", done: false },
      { name: "Build the core feature with the new skills", done: false },
      { name: "Add error handling and validation", done: false },
      { name: "Write tests for the main flow", done: false },
    ],
    project: {
      title: `Portfolio project for ${role.title}`,
      detail: "A deployed project with authentication, a database, tests and a short README.",
    },
  });

  pushPhase({
    title: "Ship, document and apply",
    description: "Make the work easy to find and tailor your resume to the role.",
    duration: "2 weeks",
    level: "Launch",
    topics: [
      { name: "Deploy the project and check it in production", done: false },
      { name: "Write a README with setup steps", done: false },
      { name: "Add the project and new skills to your resume", done: false },
      { name: "Prepare a three-minute project walkthrough", done: false },
    ],
    project: {
      title: "Application pack",
      detail: "Resume, portfolio link and a short project story that matches the role.",
    },
  });

  const totalWeeks = phases.reduce((sum, phase) => {
    const match = /(\d+)/.exec(phase.duration || "");
    return sum + (match ? Number(match[1]) : 2);
  }, 0);

  return {
    role: role.title,
    totalWeeks,
    summary: missingSkills.length
      ? `A focused ${totalWeeks}-week plan that starts with the highest-impact gaps for ${role.title}: ${sorted
          .slice(0, 3)
          .map((item) => item.name)
          .join(", ")}.`
      : `A ${totalWeeks}-week plan to deepen your ${role.title} profile with one end-to-end project.`,
    phases,
  };
}

/** Clone a template roadmap with fresh progress for one student. */
function personalize(template) {
  return {
    roleTitle: template.roleTitle,
    totalWeeks: template.totalWeeks,
    summary: template.summary,
    status: template.status || "Published",
    phases: (template.phases || []).map((phase) => ({
      id: phase.id,
      title: phase.title,
      description: phase.description,
      duration: phase.duration,
      level: phase.level,
      topics: (phase.topics || []).map((topic) => ({ name: topic.name, done: false })),
      resources: (phase.resources || []).map((resource) => ({ ...resource })),
      project: { title: phase.project?.title || "", detail: phase.project?.detail || "" },
    })),
  };
}

module.exports = { buildRoadmap, personalize, guideFor, SKILL_GUIDES };
