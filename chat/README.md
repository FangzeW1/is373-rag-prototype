# Portfolio Technical Knowledge Explorer — local application

This directory contains the Next.js frontend and RAG API for the portfolio technical knowledge explorer. The repository root contains the ten-document Markdown corpus, ingest tooling and container configuration.

## Verify and start locally (Node.js 22)

From the repository root:

```bash
cd ~/projects/is373-rag-prototype
git switch feature/floating-portfolio-assistant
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

Ask an ATLAS classification or deadline question, a Bench & Bolt security question, and a RAG architecture question. Confirm incremental answer rendering, expandable numbered evidence and full-document links. Ask another question and verify prior completed turns remain visible and contextual follow-ups resolve against the correct project's evidence. Use the Stop control during generation and verify the incomplete response is discarded and the question is restored; reload to confirm completed turns restore in the same tab (when session storage is enabled). Try an unsupported question and inspect whether the answer acknowledges missing evidence rather than inventing facts. Check 320px and 375px mobile layouts, keyboard Enter/Shift+Enter, and reduced-motion styling.

## Constraints and deployment

The app uses local LanceDB, Xenova/all-MiniLM-L6-v2 embeddings and Groq generation. It permits one active generation and up to 30 requests per hour per running process. Streaming is completed only when Groq and the server both report normal completion. Keep the feature branch isolated until CI and browser checks pass. The production server must be updated only using the published immutable image digest after the RAG PR is merged.

Read [the repository README](../README.md) for architecture and production setup. The [feature branch CI](https://github.com/FangzeW1/is373-rag-prototype/actions) runs unit tests, lint, TypeScript, build, ingestion and retrieval diagnostics. The dependency audit is diagnostic and does not establish a clean vulnerability report.

## Floating portfolio assistant (December 2026)

The static portfolio loads `portfolio-assistant.js` and `portfolio-assistant.css`, which create a bottom-right launcher on portfolio pages except the dedicated `rag-chatbot.html` page. The iframe is created only after opening; minimizing keeps it in memory while the page remains loaded. On static navigation, the iframe is reconstructed and the RAG app restores up to twelve completed turns from session storage within the browser tab when storage is available. The client sends up to five bounded prior completed exchanges to the backend for lightweight project-aware retrieval; previous answers are not treated as source evidence.

The ninth Markdown document describes canonical navigation destinations; the tenth documents the separate IS373 Career Pathway Explorer group system. `scripts/navigation-registry.mjs` contains the only clickable destinations the chat recommends; arbitrary URLs from generated Markdown are rejected. It does not redirect users. Validate manual desktop/mobile positioning, Escape to close, open-state restoration between portfolio pages, existing chat evidence, streaming, Stop, and standalone behavior. The dedicated portfolio iframe uses a sandbox; external destinations open separately rather than navigating the parent.
