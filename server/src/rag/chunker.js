import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { config } from "../config.js";

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: config.chunkSize,
  chunkOverlap: config.chunkOverlap,
});

export async function chunkDocument(text, source) {
  const docs = await splitter.createDocuments([text], [{ source }]);
  return docs.map((doc, i) => ({
    id: `${source}::${i}`,
    text: doc.pageContent,
    metadata: { source, chunk: i },
  }));
}
