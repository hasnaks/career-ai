// ---------------------------------------------------------------------------
// Demo data for the admin workspace. These are SAMPLE values only — no real
// student records. The UI reads them through services/adminService.js so a
// real Express/MongoDB API can replace them without touching components.
// ---------------------------------------------------------------------------
import { jobRoles } from "../../services/mockData";

export const demoAdminCredentials = {
  email: "admin@careerai.io",
  password: "admin123",
};

export const adminProfile = {
  id: "adm_01",
  name: "Priya Menon",
  firstName: "Priya",
  email: "priya.menon@careerai.io",
  role: "Platform Admin",
  initials: "PM",
  lastLogin: "2026-12-13T08:12:00.000Z",
};

export const adminNotifications = [
  {
    id: "an_1",
    title: "14 new student registrations",
    detail: "Mostly Computer Science students from Bengaluru.",
    time: "Today, 09:40",
    unread: true,
  },
  {
    id: "an_2",
    title: "Resume analysis batch finished",
    detail: "312 resumes analysed with a 96% success rate.",
    time: "Today, 08:05",
    unread: true,
  },
  {
    id: "an_3",
    title: "New reported issue",
    detail: "A student reports a PDF upload failure.",
    time: "Yesterday, 18:22",
    unread: false,
  },
];

export const overviewMetrics = [
  {
    id: "students",
    label: "Total registered students",
    value: 2486,
    delta: "+12.4%",
    trend: "up",
    helper: "vs. last month",
    accent: "#2447F0",
    icon: "users",
  },
  {
    id: "active",
    label: "Active users (30 days)",
    value: 1642,
    delta: "+8.1%",
    trend: "up",
    helper: "66% of all students",
    accent: "#7A5AF8",
    icon: "activity",
  },
  {
    id: "resumes",
    label: "Total resumes analysed",
    value: 7315,
    delta: "+16.8%",
    trend: "up",
    helper: "95.5% success rate",
    accent: "#0F8A63",
    icon: "file",
  },
  {
    id: "recommendations",
    label: "Career recommendations",
    value: 5120,
    delta: "+11.2%",
    trend: "up",
    helper: "Generated for 1,984 students",
    accent: "#C2771E",
    icon: "compass",
  },
];

export const usageStats = [
  { id: "session", label: "Average session", value: "6m 12s", helper: "+24s vs. last month" },
  { id: "weekly", label: "Weekly active", value: "1,204", helper: "48% of registered students" },
  { id: "uploads", label: "Analyses this week", value: "318", helper: "44 per day on average" },
  { id: "completion", label: "Roadmap completion", value: "41%", helper: "Students who finished a phase" },
];

export const userGrowth = [
  { month: "Jan", students: 1120, active: 640 },
  { month: "Feb", students: 1236, active: 702 },
  { month: "Mar", students: 1350, active: 768 },
  { month: "Apr", students: 1478, active: 842 },
  { month: "May", students: 1592, active: 926 },
  { month: "Jun", students: 1710, active: 1004 },
  { month: "Jul", students: 1834, active: 1088 },
  { month: "Aug", students: 1946, active: 1162 },
  { month: "Sep", students: 2078, active: 1240 },
  { month: "Oct", students: 2210, active: 1352 },
  { month: "Nov", students: 2352, active: 1490 },
  { month: "Dec", students: 2486, active: 1642 },
];

export const resumeActivity = [
  { week: "W1", uploads: 248, analyses: 228 },
  { week: "W2", uploads: 286, analyses: 262 },
  { week: "W3", uploads: 264, analyses: 246 },
  { week: "W4", uploads: 312, analyses: 290 },
  { week: "W5", uploads: 298, analyses: 278 },
  { week: "W6", uploads: 336, analyses: 314 },
  { week: "W7", uploads: 354, analyses: 330 },
  { week: "W8", uploads: 372, analyses: 352 },
  { week: "W9", uploads: 340, analyses: 322 },
  { week: "W10", uploads: 396, analyses: 374 },
  { week: "W11", uploads: 412, analyses: 392 },
  { week: "W12", uploads: 430, analyses: 410 },
];

// Compact seed: [id, name, email, course, university, registeredAt, lastActive, status, analyses, targetRole]
const studentSeed = [
  ["stu_1041", "Aarav Sharma", "aarav.sharma@example.com", "Computer Science", "VIT Vellore", "2026-12-08", "2026-12-12", "active", 8, "Full Stack Developer"],
  ["stu_1040", "Meera Krishnan", "meera.krishnan@example.com", "Information Technology", "NIT Trichy", "2026-12-07", "2026-12-13", "active", 5, "Frontend Developer"],
  ["stu_1039", "Rohan Verma", "rohan.verma@example.com", "Software Engineering", "BITS Pilani", "2026-12-06", "2026-12-10", "active", 3, "Backend Developer"],
  ["stu_1038", "Ishita Rao", "ishita.rao@example.com", "Data Science", "IIIT Hyderabad", "2026-12-05", "2026-12-09", "pending", 1, "Data Analyst"],
  ["stu_1037", "Kabir Nair", "kabir.nair@example.com", "Computer Science", "Anna University", "2026-12-04", "2026-11-28", "inactive", 6, "AI/ML Engineer"],
  ["stu_1036", "Ananya Gupta", "ananya.gupta@example.com", "Electronics", "DTU Delhi", "2026-12-03", "2026-12-12", "active", 4, "Full Stack Developer"],
  ["stu_1035", "Vikram Sethi", "vikram.sethi@example.com", "Computer Applications", "Christ University", "2026-12-02", "2026-12-08", "active", 2, "Frontend Developer"],
  ["stu_1034", "Sneha Iyer", "sneha.iyer@example.com", "Information Science", "RV College", "2026-12-01", "2026-12-11", "active", 7, "Data Analyst"],
  ["stu_1033", "Arjun Patel", "arjun.patel@example.com", "Computer Science", "NIT Surat", "2026-11-30", "2026-12-06", "inactive", 3, "Backend Developer"],
  ["stu_1032", "Priya Desai", "priya.desai@example.com", "Software Engineering", "SRM University", "2026-11-29", "2026-12-12", "active", 9, "Full Stack Developer"],
  ["stu_1031", "Rahul Menon", "rahul.menon@example.com", "Data Science", "IIT Madras", "2026-11-28", "2026-12-05", "pending", 0, "AI/ML Engineer"],
  ["stu_1030", "Tanvi Joshi", "tanvi.joshi@example.com", "Computer Applications", "Pune University", "2026-11-27", "2026-12-10", "active", 5, "Frontend Developer"],
  ["stu_1029", "Nikhil Reddy", "nikhil.reddy@example.com", "Computer Science", "IIIT Bangalore", "2026-11-25", "2026-12-09", "active", 6, "Backend Developer"],
  ["stu_1028", "Aditi Singh", "aditi.singh@example.com", "Information Technology", "Amity University", "2026-11-24", "2026-11-30", "inactive", 2, "Data Analyst"],
  ["stu_1027", "Karan Malhotra", "karan.malhotra@example.com", "Software Engineering", "Manipal Institute", "2026-11-22", "2026-12-11", "active", 8, "Full Stack Developer"],
  ["stu_1026", "Divya Pillai", "divya.pillai@example.com", "Computer Science", "Amrita Vishwa", "2026-11-21", "2026-12-07", "active", 4, "Frontend Developer"],
  ["stu_1025", "Siddharth Bose", "siddharth.bose@example.com", "Electronics", "Jadavpur University", "2026-11-20", "2026-12-03", "pending", 1, "AI/ML Engineer"],
  ["stu_1024", "Neha Kapoor", "neha.kapoor@example.com", "Data Science", "Delhi University", "2026-11-18", "2026-12-12", "active", 7, "Data Analyst"],
  ["stu_1023", "Yash Chawla", "yash.chawla@example.com", "Computer Applications", "NMIMS Mumbai", "2026-11-17", "2026-12-04", "active", 3, "Backend Developer"],
  ["stu_1022", "Riya Banerjee", "riya.banerjee@example.com", "Information Technology", "Heritage Institute", "2026-11-15", "2026-12-08", "active", 5, "Full Stack Developer"],
  ["stu_1021", "Mohit Agarwal", "mohit.agarwal@example.com", "Computer Science", "IIT Guwahati", "2026-11-14", "2026-11-26", "inactive", 4, "AI/ML Engineer"],
  ["stu_1020", "Ananya Nambiar", "ananya.nambiar@example.com", "Software Engineering", "PSG Tech", "2026-11-12", "2026-12-10", "active", 6, "Frontend Developer"],
  ["stu_1019", "Devansh Trivedi", "devansh.trivedi@example.com", "Computer Science", "LNMIIT Jaipur", "2026-11-10", "2026-12-01", "pending", 0, "Data Analyst"],
  ["stu_1018", "Shreya Kulkarni", "shreya.kulkarni@example.com", "Information Science", "MIT Manipal", "2026-11-08", "2026-12-09", "active", 9, "Full Stack Developer"],
];

export const students = studentSeed.map(
  ([id, name, email, course, university, registeredAt, lastActive, status, analyses, targetRole]) => ({
    id,
    name,
    email,
    course,
    university,
    registeredAt,
    lastActive,
    status,
    analyses,
    targetRole,
    initials: name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
  })
);

export const recentRegistrations = [...students]
  .sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt))
  .slice(0, 5);

export const recentAdminActivity = [
  { id: "act_1", actor: "Aarav Sharma", action: "uploaded a resume", target: "Full Stack analysis", time: "12 min ago", type: "resume" },
  { id: "act_2", actor: "Meera Krishnan", action: "completed a skill gap check", target: "Frontend Developer", time: "38 min ago", type: "skills" },
  { id: "act_3", actor: "Priya Menon", action: "published a roadmap update", target: "Full Stack Developer", time: "1 hr ago", type: "content" },
  { id: "act_4", actor: "Rohan Verma", action: "created an account", target: "Backend Developer track", time: "2 hrs ago", type: "account" },
  { id: "act_5", actor: "Kabir Nair", action: "reported an issue", target: "Resume upload error", time: "3 hrs ago", type: "issue" },
  { id: "act_6", actor: "Sneha Iyer", action: "submitted feedback", target: "4 star rating", time: "5 hrs ago", type: "feedback" },
];

export const resumeAnalytics = {
  totals: { uploaded: 7315, successful: 6982, failed: 333, successRate: 95.5 },
  history: [
    { id: "ra_2041", student: "Aarav Sharma", fileName: "aarav-sharma-resume.pdf", role: "Full Stack Developer", score: 78, status: "successful", date: "2026-12-12" },
    { id: "ra_2040", student: "Meera Krishnan", fileName: "meera-frontend.pdf", role: "Frontend Developer", score: 71, status: "successful", date: "2026-12-12" },
    { id: "ra_2039", student: "Ishita Rao", fileName: "ishita-data-cv.pdf", role: "Data Analyst", score: 58, status: "successful", date: "2026-12-11" },
    { id: "ra_2038", student: "Rohan Verma", fileName: "rohan-backend.docx", role: "Backend Developer", score: 0, status: "failed", date: "2026-12-11" },
    { id: "ra_2037", student: "Priya Desai", fileName: "priya-fullstack.pdf", role: "Full Stack Developer", score: 84, status: "successful", date: "2026-12-10" },
    { id: "ra_2036", student: "Ananya Gupta", fileName: "ananya-resume.pdf", role: "Full Stack Developer", score: 66, status: "successful", date: "2026-12-10" },
    { id: "ra_2035", student: "Nikhil Reddy", fileName: "nikhil-api.pdf", role: "Backend Developer", score: 74, status: "successful", date: "2026-12-09" },
    { id: "ra_2034", student: "Neha Kapoor", fileName: "neha-analyst.pdf", role: "Data Analyst", score: 62, status: "successful", date: "2026-12-09" },
    { id: "ra_2033", student: "Karan Malhotra", fileName: "karan-portfolio.pdf", role: "Full Stack Developer", score: 81, status: "successful", date: "2026-12-08" },
    { id: "ra_2032", student: "Shreya Kulkarni", fileName: "shreya-cv.pdf", role: "Full Stack Developer", score: 88, status: "successful", date: "2026-12-08" },
    { id: "ra_2031", student: "Tanvi Joshi", fileName: "tanvi-ui.pdf", role: "Frontend Developer", score: 69, status: "successful", date: "2026-12-07" },
    { id: "ra_2030", student: "Siddharth Bose", fileName: "siddharth-scan.jpg", role: "AI/ML Engineer", score: 0, status: "failed", date: "2026-12-07" },
    { id: "ra_2029", student: "Divya Pillai", fileName: "divya-resume.pdf", role: "Frontend Developer", score: 73, status: "successful", date: "2026-12-06" },
    { id: "ra_2028", student: "Yash Chawla", fileName: "yash-backend.pdf", role: "Backend Developer", score: 57, status: "successful", date: "2026-12-06" },
  ],
  topSkills: [
    { name: "JavaScript", count: 5124 },
    { name: "React", count: 4680 },
    { name: "HTML/CSS", count: 4312 },
    { name: "Node.js", count: 3184 },
    { name: "Git", count: 2986 },
    { name: "Express", count: 2610 },
    { name: "MongoDB", count: 2248 },
    { name: "SQL", count: 2086 },
    { name: "Python", count: 1840 },
    { name: "TypeScript", count: 1264 },
  ],
  commonGaps: [
    { name: "Testing", count: 2210 },
    { name: "Docker", count: 1984 },
    { name: "TypeScript", count: 1732 },
    { name: "System Design", count: 1520 },
    { name: "Authentication", count: 1240 },
    { name: "SQL", count: 1128 },
  ],
  scoreDistribution: [
    { band: "0–39", count: 486 },
    { band: "40–54", count: 1124 },
    { band: "55–69", count: 2210 },
    { band: "70–84", count: 2436 },
    { band: "85–100", count: 726 },
  ],
};

export const careerInsights = {
  stats: [
    { id: "total", label: "Recommendations generated", value: 5120, helper: "Across 5 role families" },
    { id: "match", label: "Average role match", value: "61%", helper: "Weighted skill coverage" },
    { id: "path", label: "Most popular path", value: "Full Stack", helper: "32% of students" },
    { id: "roles", label: "Active career paths", value: 5, helper: "Published role profiles" },
  ],
  topRoles: [
    { id: "full-stack", role: "Full Stack Developer", recommendations: 1840, avgMatch: 62 },
    { id: "frontend", role: "Frontend Developer", recommendations: 1436, avgMatch: 68 },
    { id: "backend", role: "Backend Developer", recommendations: 982, avgMatch: 54 },
    { id: "data-analyst", role: "Data Analyst", recommendations: 560, avgMatch: 49 },
    { id: "ml-engineer", role: "AI/ML Engineer", recommendations: 302, avgMatch: 38 },
  ],
  careerPaths: [
    { path: "Full Stack Developer", students: 795, share: 32 },
    { path: "Frontend Developer", students: 621, share: 25 },
    { path: "Data Analyst", students: 447, share: 18 },
    { path: "Backend Developer", students: 373, share: 15 },
    { path: "AI/ML Engineer", students: 250, share: 10 },
  ],
  interests: [
    { name: "Web development", value: 41 },
    { name: "Data & analytics", value: 24 },
    { name: "AI & machine learning", value: 19 },
    { name: "Cloud & DevOps", value: 9 },
    { name: "Product & design", value: 7 },
  ],
  missingSkills: [
    { name: "Testing", count: 1210 },
    { name: "Docker", count: 1064 },
    { name: "TypeScript", count: 940 },
    { name: "System Design", count: 812 },
    { name: "SQL", count: 688 },
    { name: "Authentication", count: 604 },
    { name: "AWS", count: 512 },
  ],
};

export const platformContent = {
  categories: [
    { id: "cat_web", name: "Web Development", description: "Frontend, backend and full stack engineering paths.", roles: 3, status: "Published" },
    { id: "cat_data", name: "Data & Analytics", description: "Analyst tracks built on SQL, Python and visualisation.", roles: 1, status: "Published" },
    { id: "cat_ai", name: "AI & Machine Learning", description: "Applied ML and deep learning career paths.", roles: 1, status: "Published" },
    { id: "cat_cloud", name: "Cloud & DevOps", description: "Deployment, containers and platform reliability.", roles: 0, status: "Draft" },
  ],
  roles: jobRoles.map((role, index) => ({
    id: role.id,
    title: role.title,
    category: index < 3 ? "Web Development" : index === 3 ? "Data & Analytics" : "AI & Machine Learning",
    demand: role.demand,
    skills: role.requiredSkills.map((skill) => skill.name),
    status: "Published",
    updatedAt: "2026-12-05",
  })),
  roadmaps: [
    { id: "rm_fullstack", role: "Full Stack Developer", weeks: 14, phases: 5, topics: 17, status: "Published", updatedAt: "2026-12-04" },
    { id: "rm_frontend", role: "Frontend Developer", weeks: 10, phases: 4, topics: 13, status: "Published", updatedAt: "2026-11-22" },
    { id: "rm_backend", role: "Backend Developer", weeks: 12, phases: 4, topics: 15, status: "Published", updatedAt: "2026-11-18" },
    { id: "rm_data", role: "Data Analyst", weeks: 8, phases: 3, topics: 11, status: "Draft", updatedAt: "2026-10-30" },
  ],
  resources: [
    { id: "res_1", title: "TypeScript for React developers", type: "Guide", duration: "3 hours", skill: "TypeScript", status: "Published" },
    { id: "res_2", title: "Testing JavaScript applications", type: "Course", duration: "2 weeks", skill: "Testing", status: "Published" },
    { id: "res_3", title: "Docker and deployment basics", type: "Workshop", duration: "6 hours", skill: "Docker", status: "Published" },
    { id: "res_4", title: "SQL joins and aggregation practice", type: "Practice set", duration: "4 hours", skill: "SQL", status: "Published" },
    { id: "res_5", title: "REST API design checklist", type: "Guide", duration: "40 minutes", skill: "REST APIs", status: "Draft" },
    { id: "res_6", title: "System design interview primer", type: "Guide", duration: "2 hours", skill: "System Design", status: "Published" },
  ],
};

export const feedbackSummary = {
  averageRating: 4.6,
  totalFeedback: 412,
  openIssues: 14,
  resolvedIssues: 58,
};

export const feedbackItems = [
  { id: "fb_101", student: "Aarav Sharma", type: "Feedback", rating: 5, category: "Career matches", message: "The role ranking matched what my mentor told me. The missing-skill list was the most useful part.", date: "2026-12-12", status: "Resolved" },
  { id: "fb_102", student: "Meera Krishnan", type: "Rating", rating: 4, category: "Resume analysis", message: "Good feedback on my resume, but the summary felt a little generic.", date: "2026-12-12", status: "Open" },
  { id: "fb_103", student: "Rohan Verma", type: "Issue", rating: 2, category: "Upload", message: "My .docx resume failed twice. The error message did not say what went wrong.", date: "2026-12-11", status: "Open" },
  { id: "fb_104", student: "Ishita Rao", type: "Feedback", rating: 5, category: "Learning roadmap", message: "The 8-week data roadmap is clear and the weekly projects are realistic.", date: "2026-12-10", status: "Resolved" },
  { id: "fb_105", student: "Kabir Nair", type: "Issue", rating: 3, category: "Skill gap", message: "One required skill was marked missing even though it is in my resume.", date: "2026-12-10", status: "In review" },
  { id: "fb_106", student: "Sneha Iyer", type: "Feedback", rating: 4, category: "Dashboard", message: "I would like to compare two role matches side by side.", date: "2026-12-09", status: "Open" },
  { id: "fb_107", student: "Ananya Gupta", type: "Rating", rating: 5, category: "Resume analysis", message: "The keyword gap list helped me rewrite my headline. Got two interview calls.", date: "2026-12-09", status: "Resolved" },
  { id: "fb_108", student: "Nikhil Reddy", type: "Issue", rating: 2, category: "Account", message: "Password reset email did not arrive until I tried a second time.", date: "2026-12-08", status: "In review" },
  { id: "fb_109", student: "Priya Desai", type: "Feedback", rating: 4, category: "Roadmap", message: "Progress did not save after I reloaded the page on mobile.", date: "2026-12-07", status: "Open" },
  { id: "fb_110", student: "Tanvi Joshi", type: "Rating", rating: 5, category: "Career matches", message: "Very easy to use. The match percentages felt fair.", date: "2026-12-06", status: "Resolved" },
  { id: "fb_111", student: "Karan Malhotra", type: "Issue", rating: 1, category: "Performance", message: "The analysis page took over a minute on a slow connection.", date: "2026-12-05", status: "Open" },
  { id: "fb_112", student: "Divya Pillai", type: "Feedback", rating: 4, category: "Learning roadmap", message: "Please add a portfolio review step to the frontend roadmap.", date: "2026-12-04", status: "Open" },
];
