import path from "node:path";
import { PDFParse } from "pdf-parse";

const SUPPORTED = new Set([".pdf", ".txt", ".md"]);

export function isSupported(filename) {
  return SUPPORTED.has(path.extname(filename).toLowerCase());
}

export async function extractText(buffer, filename) {
  const ext = path.extname(filename).toLowerCase();

  if (ext === ".pdf") {
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      return result.text;
    } finally {
      await parser.destroy();
    }
  }

  if (ext === ".txt" || ext === ".md") {
    return buffer.toString("utf-8");
  }

  throw new Error(`Unsupported file type: ${ext}`);
}
