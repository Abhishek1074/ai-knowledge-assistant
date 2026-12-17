import { useEffect, useRef, useState } from "react";
import { deleteDocument, listDocuments, uploadDocuments } from "../api.js";

export default function Sidebar() {
  const [docs, setDocs] = useState([]);
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  const refresh = () => listDocuments().then(setDocs).catch(() => setDocs([]));

  useEffect(() => {
    refresh();
  }, []);

  async function handleFiles(files) {
    if (!files.length) return;
    setUploading(true);
    setStatus("Indexing…");
    try {
      const { indexed } = await uploadDocuments(files);
      const total = indexed.reduce((n, d) => n + d.chunks, 0);
      setStatus(`Indexed ${indexed.length} file(s), ${total} chunks`);
      await refresh();
    } catch (err) {
      setStatus(err.message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleDelete(name) {
    await deleteDocument(name);
    refresh();
  }

  return (
    <aside className="sidebar">
      <h2>Documents</h2>

      <label
        className={`dropzone ${uploading ? "busy" : ""}`}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles([...e.dataTransfer.files]);
        }}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.txt,.md"
          hidden
          onChange={(e) => handleFiles([...e.target.files])}
        />
        {uploading ? "Processing…" : "Drop files or click to upload"}
      </label>
      {status && <p className="status">{status}</p>}

      <ul className="doc-list">
        {docs.map((d) => (
          <li key={d.name}>
            <span title={d.name}>{d.name}</span>
            <small>{d.chunks} chunks</small>
            <button onClick={() => handleDelete(d.name)} aria-label={`Remove ${d.name}`}>
              ✕
            </button>
          </li>
        ))}
        {docs.length === 0 && <li className="muted">No documents yet</li>}
      </ul>
    </aside>
  );
}
