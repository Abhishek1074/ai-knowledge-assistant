import { Router } from "express";
import multer from "multer";
import { extractText, isSupported } from "../rag/loader.js";
import { chunkDocument } from "../rag/chunker.js";
import { addChunks, listSources, deleteSource } from "../rag/vectorStore.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, isSupported(file.originalname)),
});

const router = Router();

// POST /api/documents  - upload one or more files and index them
router.post("/", upload.array("files", 10), async (req, res, next) => {
  try {
    if (!req.files?.length) {
      return res.status(400).json({ error: "Upload at least one .pdf, .txt or .md file" });
    }

    const results = [];
    for (const file of req.files) {
      const text = await extractText(file.buffer, file.originalname);
      if (!text.trim()) {
        results.push({ name: file.originalname, chunks: 0, skipped: "no text found" });
        continue;
      }
      await deleteSource(file.originalname);
      const chunks = await chunkDocument(text, file.originalname);
      await addChunks(chunks);
      results.push({ name: file.originalname, chunks: chunks.length });
    }

    res.status(201).json({ indexed: results });
  } catch (err) {
    next(err);
  }
});

// GET /api/documents  - list indexed documents
router.get("/", async (_req, res, next) => {
  try {
    res.json({ documents: await listSources() });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/documents/:name  - remove a document from the index
router.delete("/:name", async (req, res, next) => {
  try {
    await deleteSource(req.params.name);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
