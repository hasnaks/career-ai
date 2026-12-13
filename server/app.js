const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const authRoutes = require("./routes/authRoutes");
const resumeRoutes = require("./routes/resumeRoutes");
const skillRoutes = require("./routes/skillRoutes");
const careerRoutes = require("./routes/careerRoutes");
const resultRoutes = require("./routes/resultRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");
const adminRoutes = require("./routes/adminRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

function corsOptions() {
  const isProduction = process.env.NODE_ENV === "production";
  const defaultOrigin = isProduction ? "" : "http://localhost:5173";
  const configured = String(process.env.CLIENT_ORIGIN || defaultOrigin)
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  return {
    origin(origin, callback) {
      // Allow server-to-server tools (curl, tests) that send no Origin.
      if (!origin || configured.includes(origin)) return callback(null, true);
      // Vite may pick another port when 5173 is busy during development.
      if (!isProduction && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
        return callback(null, true);
      }
      return callback(new Error("This origin is not allowed by CORS."));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-auth-token"],
    maxAge: 86400,
  };
}

function createApp() {
  const app = express();

  app.disable("x-powered-by");
  const helmetOptions = { contentSecurityPolicy: false };
  if (process.env.NODE_ENV !== "production") helmetOptions.strictTransportSecurity = false;
  app.use(helmet(helmetOptions));
  app.use(cors(corsOptions()));
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));

  app.get("/api/health", (req, res) =>
    res.json({
      status: "ok",
      service: "careerai-api",
      time: new Date().toISOString(),
      aiEnabled: String(process.env.AI_ENABLED).toLowerCase() === "true" && Boolean(process.env.AI_API_KEY),
    })
  );

  app.use("/api/auth", authRoutes);
  app.use("/api/resume", resumeRoutes);
  app.use("/api/skills", skillRoutes);
  app.use("/api/career", careerRoutes);
  app.use("/api/results", resultRoutes);
  app.use("/api/feedback", feedbackRoutes);
  app.use("/api/admin", adminRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
