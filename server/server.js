const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const createApp = require("./app");
const { connectDB, disconnectDB } = require("./config/db");
const { aiStatus } = require("./services/aiService");

const PORT = Number(process.env.PORT) || 5000;
const HOST = process.env.HOST || "127.0.0.1";

async function start() {
  if (!process.env.JWT_SECRET) {
    console.error("[start] JWT_SECRET is not set. Add it to server/.env before starting.");
    process.exit(1);
  }

  await connectDB();

  const app = createApp();
  const server = app.listen(PORT, HOST, () => {
    console.log(`[start] CareerAI API on http://${HOST}:${PORT}/api`);
    const ai = aiStatus();
    console.log(`[start] AI features: ${ai.enabled ? `enabled (${ai.model})` : "disabled (rule-based analysis)"}`);
  });

  const shutdown = async (signal) => {
    console.log(`[stop] ${signal} received, closing server.`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

start().catch((error) => {
  console.error("[start] failed:", error.message);
  process.exit(1);
});
