import express from "express";
import cors from "cors";
import { config } from "./config.js";
import documentsRouter from "./routes/documents.js";
import chatRouter from "./routes/chat.js";

const app = express();

app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/documents", documentsRouter);
app.use("/api/chat", chatRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Internal server error" });
});

const keyName = config.llmProvider === "claude" ? "ANTHROPIC_API_KEY" : "GOOGLE_API_KEY";
if (!process.env[keyName]) {
  console.warn(`Warning: ${keyName} not set (see .env.example)`);
}

app.listen(config.port, () => {
  console.log(`Server listening on http://localhost:${config.port} (llm: ${config.llmProvider})`);
});
