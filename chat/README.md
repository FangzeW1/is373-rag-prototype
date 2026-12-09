# Portfolio Technical Knowledge Explorer — local application

This directory contains the Next.js frontend and RAG API for the portfolio technical knowledge explorer. The repository root contains the seven-document Markdown corpus, ingest tooling and container configuration.

## Verify and start locally (Node.js 22)

From the repository root:

```bash
cd ~/projects/is373-rag-prototype
git switch feature/final-rag-overhaul
git pull --ff-only
cd chat
npm ci
npm test
npm run lint
npx tsc --noEmit
npm run build
node scripts/ingest.mjs
npm run dev
```

Open http://localhost:3000. **Do not commit secrets.** The API needs `GROQ_API_KEY` in an untracked `chat/.env.local` file for actual responses. The browser does not receive this key. Ingestion downloads the MiniLM model on a fresh machine, stores chunk embeddings in the repository-root `rag-data` directory, and recreates the LanceDB table from the current Markdown files. Re-ingest after updating the corpus.

## Test conversational behavior

Ask an ATLAS classification or deadline question, a Bench & Bolt security question, and a RAG architecture question. Confirm incremental answer rendering, expandable numbered evidence and full-document links. Ask another question and verify prior completed turns remain visible while retrieval is independent for each request. Use the Stop control during generation and verify the incomplete response is discarded and the question is restored; reload to confirm page-memory history resets. Try an unsupported question and inspect whether the answer acknowledges missing evidence rather than inventing facts. Check 320px and 375px mobile layouts, keyboard Enter/Shift+Enter, and reduced-motion styling.

## Constraints and deployment

The app uses local LanceDB, Xenova/all-MiniLM-L6-v2 embeddings and Groq generation. It permits one active generation and up to 30 requests per hour per running process. Streaming is completed only when Groq and the server both report normal completion. Do not merge or deploy the feature branch without approval; the live chatbot may still use the earlier corpus and interface.

Read [the repository README](../README.md) for architecture and production setup. The [feature branch CI](https://github.com/FangzeW1/is373-rag-prototype/actions) runs unit tests, lint, TypeScript, build, ingestion and retrieval diagnostics. The dependency audit is diagnostic and does not establish a clean vulnerability report.
