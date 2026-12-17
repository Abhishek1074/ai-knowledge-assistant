import { useState } from "react";

export default function ChatInput({ disabled, onSend, onStop }) {
  const [text, setText] = useState("");

  function submit(e) {
    e.preventDefault();
    const q = text.trim();
    if (!q || disabled) return;
    onSend(q);
    setText("");
  }

  return (
    <form className="chat-input" onSubmit={submit}>
      <textarea
        rows={1}
        value={text}
        placeholder="Ask a question about your documents…"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) submit(e);
        }}
      />
      {disabled ? (
        <button type="button" className="stop" onClick={onStop}>
          Stop
        </button>
      ) : (
        <button type="submit" disabled={!text.trim()}>
          Send
        </button>
      )}
    </form>
  );
}
