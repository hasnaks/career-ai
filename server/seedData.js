// Seed content for development. These are sample values, not production data.

const CATEGORIES = [
  { name: "Web Development", description: "Frontend, backend and full stack engineering paths.", status: "Published" },
  { name: "Data & Analytics", description: "Analyst tracks built on SQL, Python and visualisation.", status: "Published" },
  { name: "AI & Machine Learning", description: "Applied ML and deep learning career paths.", status: "Published" },
  { name: "Cloud & DevOps", description: "Deployment, containers and platform reliability.", status: "Draft" },
];

const ROLES = [
  {
    slug: "full-stack",
    title: "Full Stack Developer",
    category: "Web Development",
    description: "Own features end to end — from React interfaces and API design to data modelling and deployment.",
    demand: "High demand",
    growth: "+18% projected growth",
    salary: "₹8–16 LPA entry",
    requiredSkills: [
      ["JavaScript", 95], ["React", 90], ["Node.js", 90], ["Express", 85], ["MongoDB", 80],
      ["REST APIs", 85], ["SQL", 70], ["Git", 75], ["TypeScript", 65], ["Testing", 60],
    ],
  },
  {
    slug: "frontend",
    title: "Frontend Developer",
    category: "Web Development",
    description: "Build refined, accessible product interfaces with a strong eye for component design and performance.",
    demand: "High demand",
    growth: "+14% projected growth",
    salary: "₹6–13 LPA entry",
    requiredSkills: [
      ["HTML/CSS", 95], ["JavaScript", 95], ["React", 95], ["TypeScript", 80],
      ["Accessibility", 65], ["Performance", 65], ["Testing", 60], ["Git", 70],
    ],
  },
  {
    slug: "backend",
    title: "Backend Developer",
    category: "Web Development",
    description: "Design reliable services, APIs and data models that power products at scale.",
    demand: "Steady demand",
    growth: "+12% projected growth",
    salary: "₹7–15 LPA entry",
    requiredSkills: [
      ["Node.js", 95], ["Express", 90], ["REST APIs", 90], ["SQL", 85], ["MongoDB", 75],
      ["Authentication", 70], ["Docker", 65], ["Testing", 65], ["System Design", 60], ["Git", 70],
    ],
  },
  {
    slug: "data-analyst",
    title: "Data Analyst",
    category: "Data & Analytics",
    description: "Turn raw data into decisions using SQL, Python and clear visual storytelling.",
    demand: "High demand",
    growth: "+21% projected growth",
    salary: "₹5–11 LPA entry",
    requiredSkills: [
      ["SQL", 95], ["Excel", 80], ["Python", 80], ["Pandas", 75],
      ["Statistics", 75], ["Data Visualization", 80], ["Power BI", 60], ["Communication", 65],
    ],
  },
  {
    slug: "ml-engineer",
    title: "AI/ML Engineer",
    category: "AI & Machine Learning",
    description: "Train, evaluate and ship machine learning models that solve real product problems.",
    demand: "Rising demand",
    growth: "+26% projected growth",
    salary: "₹9–18 LPA entry",
    requiredSkills: [
      ["Python", 95], ["Machine Learning", 95], ["Statistics", 85], ["Pandas", 80],
      ["NumPy", 75], ["Scikit-learn", 75], ["Deep Learning", 65], ["TensorFlow", 60], ["SQL", 60],
    ],
  },
];

const RESOURCES = [
  { title: "TypeScript for React developers", type: "Guide", duration: "3 hours", skill: "TypeScript", status: "Published" },
  { title: "Testing JavaScript applications", type: "Course", duration: "2 weeks", skill: "Testing", status: "Published" },
  { title: "Docker and deployment basics", type: "Workshop", duration: "6 hours", skill: "Docker", status: "Published" },
  { title: "SQL joins and aggregation practice", type: "Practice set", duration: "4 hours", skill: "SQL", status: "Published" },
  { title: "REST API design checklist", type: "Guide", duration: "40 minutes", skill: "REST APIs", status: "Draft" },
  { title: "System design interview primer", type: "Guide", duration: "2 hours", skill: "System Design", status: "Published" },
];

// [name, email, course, university, status, targetRole]
const STUDENTS = [
  ["Aarav Sharma", "aarav.sharma@example.com", "Computer Science", "VIT Vellore", "active", "Full Stack Developer"],
  ["Meera Krishnan", "meera.krishnan@example.com", "Information Technology", "NIT Trichy", "active", "Frontend Developer"],
  ["Rohan Verma", "rohan.verma@example.com", "Software Engineering", "BITS Pilani", "active", "Backend Developer"],
  ["Ishita Rao", "ishita.rao@example.com", "Data Science", "IIIT Hyderabad", "pending", "Data Analyst"],
  ["Kabir Nair", "kabir.nair@example.com", "Computer Science", "Anna University", "inactive", "AI/ML Engineer"],
  ["Ananya Gupta", "ananya.gupta@example.com", "Electronics", "DTU Delhi", "active", "Full Stack Developer"],
  ["Vikram Sethi", "vikram.sethi@example.com", "Computer Applications", "Christ University", "active", "Frontend Developer"],
  ["Sneha Iyer", "sneha.iyer@example.com", "Information Science", "RV College", "active", "Data Analyst"],
  ["Arjun Patel", "arjun.patel@example.com", "Computer Science", "NIT Surat", "inactive", "Backend Developer"],
  ["Priya Desai", "priya.desai@example.com", "Software Engineering", "SRM University", "active", "Full Stack Developer"],
  ["Rahul Menon", "rahul.menon@example.com", "Data Science", "IIT Madras", "pending", "AI/ML Engineer"],
  ["Tanvi Joshi", "tanvi.joshi@example.com", "Computer Applications", "Pune University", "active", "Frontend Developer"],
  ["Nikhil Reddy", "nikhil.reddy@example.com", "Computer Science", "IIIT Bangalore", "active", "Backend Developer"],
  ["Aditi Singh", "aditi.singh@example.com", "Information Technology", "Amity University", "inactive", "Data Analyst"],
  ["Karan Malhotra", "karan.malhotra@example.com", "Software Engineering", "Manipal Institute", "active", "Full Stack Developer"],
  ["Divya Pillai", "divya.pillai@example.com", "Computer Science", "Amrita Vishwa", "active", "Frontend Developer"],
  ["Siddharth Bose", "siddharth.bose@example.com", "Electronics", "Jadavpur University", "pending", "AI/ML Engineer"],
  ["Neha Kapoor", "neha.kapoor@example.com", "Data Science", "Delhi University", "active", "Data Analyst"],
  ["Yash Chawla", "yash.chawla@example.com", "Computer Applications", "NMIMS Mumbai", "active", "Backend Developer"],
  ["Riya Banerjee", "riya.banerjee@example.com", "Information Technology", "Heritage Institute", "active", "Full Stack Developer"],
  ["Mohit Agarwal", "mohit.agarwal@example.com", "Computer Science", "IIT Guwahati", "inactive", "AI/ML Engineer"],
  ["Ananya Nambiar", "ananya.nambiar@example.com", "Software Engineering", "PSG Tech", "active", "Frontend Developer"],
  ["Devansh Trivedi", "devansh.trivedi@example.com", "Computer Science", "LNMIIT Jaipur", "pending", "Data Analyst"],
  ["Shreya Kulkarni", "shreya.kulkarni@example.com", "Information Science", "MIT Manipal", "active", "Full Stack Developer"],
];

// Feedback text is sample content. Student names are matched to seeded accounts.
const FEEDBACK = [
  ["Aarav Sharma", "Feedback", 5, "Career matches", "The role ranking matched what my mentor told me. The missing-skill list was the most useful part.", "Resolved"],
  ["Meera Krishnan", "Rating", 4, "Resume analysis", "Good feedback on my resume, but the summary felt a little generic.", "Open"],
  ["Rohan Verma", "Issue", 2, "Upload", "My .docx resume failed twice. The error message did not say what went wrong.", "Open"],
  ["Ishita Rao", "Feedback", 5, "Learning roadmap", "The 8-week data roadmap is clear and the weekly projects are realistic.", "Resolved"],
  ["Kabir Nair", "Issue", 3, "Skill gap", "One required skill was marked missing even though it is in my resume.", "In review"],
  ["Sneha Iyer", "Feedback", 4, "Dashboard", "I would like to compare two role matches side by side.", "Open"],
  ["Ananya Gupta", "Rating", 5, "Resume analysis", "The keyword gap list helped me rewrite my headline. Got two interview calls.", "Resolved"],
  ["Nikhil Reddy", "Issue", 2, "Account", "Password reset email did not arrive until I tried a second time.", "In review"],
  ["Priya Desai", "Feedback", 4, "Roadmap", "Progress did not save after I reloaded the page on mobile.", "Open"],
  ["Tanvi Joshi", "Rating", 5, "Career matches", "Very easy to use. The match percentages felt fair.", "Resolved"],
  ["Karan Malhotra", "Issue", 1, "Performance", "The analysis page took over a minute on a slow connection.", "Open"],
  ["Divya Pillai", "Feedback", 4, "Learning roadmap", "Please add a portfolio review step to the frontend roadmap.", "Open"],
];

module.exports = { CATEGORIES, ROLES, RESOURCES, STUDENTS, FEEDBACK };
