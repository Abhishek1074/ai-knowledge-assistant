import { useEffect, useRef, useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import ChatMessage from "./components/ChatMessage.jsx";
import ChatInput from "./components/ChatInput.jsx";
import { streamChat } from "./api.js";

export default function App() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const updateLast = (fn) =>
    setMessages((prev) => {
      const copy = [...prev];
      copy[copy.length - 1] = fn(copy[copy.length - 1]);
      return copy;
    });

  async function handleSend(question) {
    const history = messages.map(({ role, content }) => ({ role, content }));
    setMessages((prev) => [
      ...prev,
      { role: "user", content: question },
      { role: "assistant", content: "", sources: [], streaming: true },
    ]);
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamChat({
        question,
        history,
        signal: controller.signal,
        onSources: (sources) => updateLast((m) => ({ ...m, sources })),
        onToken: (token) => updateLast((m) => ({ ...m, content: m.content + token })),
      });
    } catch (err) {
      if (err.name !== "AbortError") {
        updateLast((m) => ({ ...m, content: m.content || `Error: ${err.message}`, error: true }));
      }
    } finally {
      updateLast((m) => ({ ...m, streaming: false }));
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <Sidebar />
      <main className="chat">
        <header className="chat-header">
          <h1>AI Knowledge Assistant</h1>
          <p>Ask questions about your documents. Answers are grounded in retrieved sources.</p>
        </header>

        <section className="messages">
          {messages.length === 0 && (
            <div className="empty">
              <h2>Upload a document to get started</h2>
              <p>Supports PDF, TXT and Markdown files.</p>
            </div>
          )}
          {messages.map((m, i) => (
            <ChatMessage key={i} message={m} />
          ))}
          <div ref={bottomRef} />
        </section>

        <ChatInput
          disabled={loading}
          onSend={handleSend}
          onStop={() => abortRef.current?.abort()}
        />
      </main>
    </div>
  );
}
