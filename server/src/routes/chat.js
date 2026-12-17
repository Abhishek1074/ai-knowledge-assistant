import { Router } from "express";
import { answerQuestion } from "../rag/chain.js";

const router = Router();

/**
 * POST /api/chat
 * Body: { question: string, history?: [{ role, content }] }
 *
 * Responds with Server-Sent Events:
 *   event: sources  -> JSON array of retrieved chunks
 *   event: token    -> JSON string with the next piece of the answer
 *   event: done
 *   event: error    -> JSON { message }
 */
router.post("/", async (req, res) => {
  const { question, history = [] } = req.body ?? {};
  if (!question?.trim()) {
    return res.status(400).json({ error: "question is required" });
  }

  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });

  const send = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);

  let aborted = false;
  res.on("close", () => {
    aborted = true;
  });

  try {
    const { sources, stream } = await answerQuestion(question, history.slice(-6));
    send("sources", sources);

    for await (const token of stream) {
      if (aborted) break;
      send("token", token);
    }
    send("done", {});
  } catch (err) {
    console.error(err);
    send("error", { message: err.message || "Something went wrong" });
  } finally {
    res.end();
  }
});

export default router;
