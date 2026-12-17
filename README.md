# AI Knowledge Assistant

RAG based Q&A app. You upload documents (pdf/txt/md), they get chunked + embedded into Chroma, and when you ask a question the relevant chunks are pulled out and sent to Claude along with the question. Answers stream back to the UI with citations to the source chunks.

**Stack:** React (Vite), Node.js, Express, LangChain, ChromaDB, Claude API (Gemini also supported)

## How it works

**Ingestion**
1. File is uploaded to `/api/documents` (multer, kept in memory)
2. Text is extracted (`pdf-parse` for PDFs)
3. Split into ~1000 char chunks with 200 overlap using LangChain's `RecursiveCharacterTextSplitter`
4. Chunks are embedded (all-MiniLM-L6-v2, runs locally) and upserted into a Chroma collection

**Query**
1. Question is embedded and the top 4 closest chunks are fetched from Chroma (cosine)
2. Chunks are numbered and put into the system prompt
3. Prompt -> ChatAnthropic -> string parser (LangChain chain), streamed back over SSE
4. Frontend reads the stream, renders tokens as they come and shows the sources under the answer

Model is told to only answer from the given context and to cite `[n]`, so if the docs don't have the answer it says so instead of making something up.

## Running locally

Need Node 20+ and an API key for the LLM. Set `LLM_PROVIDER` in `.env`:
- `claude` - Anthropic API key
- `gemini` - Google AI Studio key (has a free tier, good for local dev)

```bash
cd server
cp .env.example .env   # add your API key
npm install

# terminal 1 - vector db (or `docker compose up -d` if you have docker)
npm run db             # :8000

# terminal 2 - api
npm run dev            # :5000

# frontend (another terminal)
cd client
npm install
npm run dev            # :5173
```

First upload will take a few seconds extra since the embedding model gets downloaded once.

## API

| Method | Route | |
|---|---|---|
| POST | `/api/documents` | multipart upload, field name `files` |
| GET | `/api/documents` | list indexed docs + chunk count |
| DELETE | `/api/documents/:name` | remove a doc from the index |
| POST | `/api/chat` | body `{ question, history }`, returns SSE (`sources`, `token`, `done`, `error`) |

## Config

See `server/.env.example`. `LLM_PROVIDER` switches between Claude and Gemini. Other useful ones are `CHUNK_SIZE`, `CHUNK_OVERLAP` and `TOP_K` if you want to play with retrieval.

## Folder structure

```
server/src
  index.js
  config.js
  rag/        loader, chunker, vectorStore, chain
  routes/     documents, chat
client/src
  App.jsx
  api.js
  components/ Sidebar, ChatMessage, ChatInput
```

## TODO
- [ ] auth + per-user collections
- [ ] support docx
- [ ] hybrid search (bm25 + vector)
