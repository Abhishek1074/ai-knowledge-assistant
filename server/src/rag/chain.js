import { ChatAnthropic } from "@langchain/anthropic";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { config } from "../config.js";
import { search } from "./vectorStore.js";

let chain;

function createModel() {
  if (config.llmProvider === "claude") {
    return new ChatAnthropic({
      apiKey: config.anthropicApiKey,
      model: config.claudeModel,
      temperature: 0.2,
      maxTokens: 1024,
    });
  }
  // gemini has a free tier, handy for local dev
  return new ChatGoogleGenerativeAI({
    apiKey: config.googleApiKey,
    model: config.geminiModel,
    temperature: 0.2,
    maxOutputTokens: 1024,
  });
}

// lazy init so the server can boot without an API key
function getChain() {
  if (!chain) {
    chain = prompt.pipe(createModel()).pipe(new StringOutputParser());
  }
  return chain;
}

const prompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    `You are a helpful knowledge assistant. Answer the user's question using ONLY the context below.
Cite the sources you used inline as [1], [2], ... matching the numbered context blocks.
If the context does not contain the answer, say you could not find it in the uploaded documents.

Context:
{context}`,
  ],
  ["placeholder", "{history}"],
  ["human", "{question}"],
]);

function formatContext(chunks) {
  return chunks
    .map((c, i) => `[${i + 1}] (source: ${c.source})\n${c.text}`)
    .join("\n\n---\n\n");
}

export async function answerQuestion(question, history = []) {
  const sources = await search(question);

  const stream = await getChain().stream({
    context: sources.length ? formatContext(sources) : "(no documents uploaded yet)",
    history: history.map((m) => [m.role === "user" ? "human" : "ai", m.content]),
    question,
  });

  return { sources, stream };
}
