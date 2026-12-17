const BASE = "/api";

export async function uploadDocuments(files) {
  const form = new FormData();
  for (const f of files) form.append("files", f);
  const res = await fetch(`${BASE}/documents`, { method: "POST", body: form });
  if (!res.ok) throw new Error((await res.json()).error || "Upload failed");
  return res.json();
}

export async function listDocuments() {
  const res = await fetch(`${BASE}/documents`);
  if (!res.ok) throw new Error("Could not load documents");
  return (await res.json()).documents;
}

export async function deleteDocument(name) {
  await fetch(`${BASE}/documents/${encodeURIComponent(name)}`, { method: "DELETE" });
}

// reads the SSE stream from /api/chat
export async function streamChat({ question, history, onSources, onToken, signal }) {
  const res = await fetch(`${BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, history }),
    signal,
  });
  if (!res.ok || !res.body) throw new Error("Chat request failed");

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const events = buffer.split("\n\n");
    buffer = events.pop();

    for (const raw of events) {
      const event = raw.match(/^event: (.*)$/m)?.[1];
      const data = raw.match(/^data: (.*)$/m)?.[1];
      if (!event || data == null) continue;
      const payload = JSON.parse(data);

      if (event === "sources") onSources(payload);
      else if (event === "token") onToken(payload);
      else if (event === "error") throw new Error(payload.message);
    }
  }
}
