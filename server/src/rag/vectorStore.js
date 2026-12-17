import { ChromaClient } from "chromadb";
import { DefaultEmbeddingFunction } from "@chroma-core/default-embed";
import { config } from "../config.js";

const url = new URL(config.chromaUrl);
const client = new ChromaClient({
  host: url.hostname,
  port: Number(url.port) || (url.protocol === "https:" ? 443 : 80),
  ssl: url.protocol === "https:",
});

// all-MiniLM-L6-v2, runs locally
const embeddingFunction = new DefaultEmbeddingFunction();

let collectionPromise;

function getCollection() {
  if (!collectionPromise) {
    collectionPromise = client.getOrCreateCollection({
      name: config.collectionName,
      embeddingFunction,
      metadata: { "hnsw:space": "cosine" },
    });
  }
  return collectionPromise;
}

export async function addChunks(chunks) {
  const collection = await getCollection();
  await collection.upsert({
    ids: chunks.map((c) => c.id),
    documents: chunks.map((c) => c.text),
    metadatas: chunks.map((c) => c.metadata),
  });
}

export async function search(query, k = config.topK) {
  const collection = await getCollection();
  const result = await collection.query({ queryTexts: [query], nResults: k });

  const docs = result.documents[0] ?? [];
  return docs.map((text, i) => ({
    text,
    source: result.metadatas[0][i]?.source,
    chunk: result.metadatas[0][i]?.chunk,
    score: result.distances?.[0]?.[i] != null ? 1 - result.distances[0][i] : null,
  }));
}

export async function listSources() {
  const collection = await getCollection();
  const { metadatas } = await collection.get({ include: ["metadatas"] });
  const counts = {};
  for (const m of metadatas) {
    if (m?.source) counts[m.source] = (counts[m.source] || 0) + 1;
  }
  return Object.entries(counts).map(([name, chunks]) => ({ name, chunks }));
}

export async function deleteSource(source) {
  const collection = await getCollection();
  await collection.delete({ where: { source } });
}
