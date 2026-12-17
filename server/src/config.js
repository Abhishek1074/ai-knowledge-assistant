import "dotenv/config";

export const config = {
  port: Number(process.env.PORT) || 5000,
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  llmProvider: (process.env.LLM_PROVIDER || "gemini").toLowerCase(),
  anthropicApiKey: process.env.ANTHROPIC_API_KEY,
  googleApiKey: process.env.GOOGLE_API_KEY,
  geminiModel: process.env.GEMINI_MODEL || "gemini-flash-latest",
  claudeModel: process.env.CLAUDE_MODEL || "claude-sonnet-4-5",
  chromaUrl: process.env.CHROMA_URL || "http://localhost:8000",
  collectionName: process.env.CHROMA_COLLECTION || "knowledge_base",
  chunkSize: Number(process.env.CHUNK_SIZE) || 1000,
  chunkOverlap: Number(process.env.CHUNK_OVERLAP) || 200,
  topK: Number(process.env.TOP_K) || 4,
};
