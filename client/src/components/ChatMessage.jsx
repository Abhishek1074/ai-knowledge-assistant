import { useState } from "react";
import Markdown from "react-markdown";

function SourceList({ sources }) {
  const [open, setOpen] = useState(null);
  if (!sources?.length) return null;

  return (
    <div className="sources">
      <span className="sources-label">Sources</span>
      <div className="source-chips">
        {sources.map((s, i) => (
          <button
            key={i}
            className={`chip ${open === i ? "active" : ""}`}
            onClick={() => setOpen(open === i ? null : i)}
          >
            [{i + 1}] {s.source}
            {s.score != null && <em> · {(s.score * 100).toFixed(0)}%</em>}
          </button>
        ))}
      </div>
      {open != null && <blockquote className="source-preview">{sources[open].text}</blockquote>}
    </div>
  );
}

export default function ChatMessage({ message }) {
  const { role, content, sources, streaming, error } = message;

  return (
    <div className={`message ${role} ${error ? "error" : ""}`}>
      <div className="avatar">{role === "user" ? "You" : "AI"}</div>
      <div className="bubble">
        {content ? <Markdown>{content}</Markdown> : streaming && <span className="typing">Thinking…</span>}
        {streaming && content && <span className="cursor">▍</span>}
        {role === "assistant" && !streaming && <SourceList sources={sources} />}
      </div>
    </div>
  );
}
