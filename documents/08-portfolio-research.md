# Portfolio Research Articles and Engineering Context

## Scope and source provenance
The summaries here reflect research articles in [the portfolio research catalogue](https://github.com/FangzeW1/portfolio-research/blob/main/docs/research.html), examined December 9, 2026. Educational comparisons, past TaskNest plans, and currently implemented features are distinguished. This knowledge base is a static Markdown index built into the Docker image, not a live HTML crawler.

## Retrieval-Augmented Generation (RAG)
Source: [RAG and Vector Search](https://github.com/FangzeW1/portfolio-research/blob/main/docs/rag.html).

A RAG workflow chunks, embeds, and indexes documents; it embeds the user question to retrieve relevant passages, then sends those passages to a language model. Small chunks may increase precision while losing surrounding context. Keyword search uses lexical overlap; vector search uses learned semantic representations. Hybrid search combines both, and graph retrieval represents relationships. **The actual knowledge explorer uses vector retrieval in LanceDB, not hybrid search or a knowledge graph.** Similarity cannot establish truth, and generated numbered references are not independently validated claim-to-source citations.

## Chat Completion APIs and streaming
Source: [Chat Completion APIs](https://github.com/FangzeW1/portfolio-research/blob/main/docs/chat-apis.html).

Chat APIs accept model and message parameters and may produce incremental tokens through server-sent events (SSE). The application must protect API keys, bound input and output sizes, handle rate limits, detect provider failure, and avoid presenting interrupted output as complete.

**Implemented streaming behavior of the Portfolio Technical Knowledge Explorer:** the Next.js API retrieves evidence, sends it to Groq with streaming enabled, and forwards provider SSE to the browser. The interface progressively displays streamed tokens, provides a Stop button, and discards incomplete or interrupted answers. The server checks for the provider's normal `stop` finish reason and `[DONE]` marker before forwarding numbered retrieved evidence and a final completion event. An early connection close, failure, or cancellation must not be shown as a successful finished answer. Browser conversation history contains completed exchanges in session storage when allowed, allowing restoration within the same tab across reloads; no conversation is saved to the server. Each new question is retrieved independently without sending previous chat turns to Groq.

ATLAS has a separate Groq listing analysis feature with server-side checks that quoted excerpts occur in the listing or profile; this is not a mechanism for independently validating every RAG claim or verifying an employer's vacancy status.

## Model Context Protocol (MCP)
Source: [Model Context Protocol](https://github.com/FangzeW1/portfolio-research/blob/main/docs/mcp.html).

MCP provides a standard connection between an AI host/client and servers that expose tools, resources, and prompts. Tool schemas, authorization, source trust, and human permission matter. The portfolio article describes an illustrative eBay pricing connector; it is a **research example**, not a deployed integration. **The knowledge explorer does not use MCP or call external tool servers.** It queries locally indexed Markdown and calls Groq for generation.

## Ingestion, TF-IDF, and source freshness
Source: [Data Ingestion and Information Retrieval](https://github.com/FangzeW1/portfolio-research/blob/main/docs/data-ingestion.html).

Ingestion normalizes records and preserves identifiers, URLs, dates, and origin. It should account for absent fields, duplicates, timeouts, partial API failures, and cache staleness. TF-IDF and cosine similarity rank by word-based relevance; learned text embeddings support semantic similarity. Reachability of a job application URL is not proof a vacancy remains open, and explicit deadlines must be kept separate from inferred priority and rolling availability.

ATLAS imports from selected employer sources and separates source verification from AI explanation. The team Career Pathway Explorer's BLS material uses a source registry and TF-IDF matching; the author's documented role centered on editorial review and pathway writing, whereas colleagues handled matching and importing. This research is **not** proof that the RAG demo ingests BLS pages or employer job feeds.

## Backend architecture
Source: [Backend Architecture](https://github.com/FangzeW1/portfolio-research/blob/main/docs/backend-architecture.html).

Flask is a Python web framework for HTTP handlers, Jinja templates, and application services; Gunicorn can serve it. Next.js combines React UI and Node.js server-side route handlers. Bench & Bolt implements Flask validation services and SQLite-backed repair inquiry workflows. ATLAS uses Next.js API routes for employer discovery, verification, analysis, and saved opportunities. The knowledge explorer itself has a Next.js browser UI and API for LanceDB retrieval and streaming Groq generation. The November TaskNest service-layer experiment in the article is a **proposal**, not an implemented TaskNest app.

## Authentication and security
Source: [Authentication and Security](https://github.com/FangzeW1/portfolio-research/blob/main/docs/authentication.html).

Authentication checks identity; authorization determines access to private records and actions. Sessions, cookie protections, CSRF defenses, password hashing, and login throttling each address different concerns. ATLAS uses Better Auth accounts and restricts saved opportunities by owner. Bench & Bolt uses coordinator Flask sessions, protected routes, CSRF validation, and persistent SQLite-based login throttling. The **RAG demo does not have visitor accounts, owner-specific chats, or persistent conversation storage**; it keeps the Groq API credential server-side and limits in-process generation concurrency.

## Persistence and databases
Source: [Persistence and Database Design](https://github.com/FangzeW1/portfolio-research/blob/main/docs/persistence.html).

SQLite is an embedded **relational** database with transactions and constraints, not a vector or graph database. Bench & Bolt also uses SQLite triggers to enforce validity even for direct database writes. Volumes keep mutable application data safe from Docker container recreation, though independent backup checks remain necessary. The RAG application's LanceDB stores document vectors and is built into the Docker image during ingestion; it does not persist user chat history. The article's original TaskNest assignment-saving examples are historical plans only.

## Testing and evaluation
Source: [Testing Strategy](https://github.com/FangzeW1/portfolio-research/blob/main/docs/testing-strategy.html).

Unit tests check focused behavior, integration tests check boundaries, smoke tests check startup, and browser/peer review identify usability or workflow gaps. RAG automated tests cover Markdown chunking and SSE stream handling, including interruption/incomplete-response checks. GitHub Actions performs tests, lint, TypeScript checks, a production build, ingestion, and a diagnostic retrieval run. These do **not** guarantee every generated claim is accurate or that the live site is healthy. The November TaskNest manual evaluation is historical and must not be attributed to the current expanded corpus.

## Docker, hosting, and networking
Sources: [Containerization with Docker](https://github.com/FangzeW1/portfolio-research/blob/main/docs/containerization.html) and [CI/CD and Software Supply Chains](https://github.com/FangzeW1/portfolio-research/blob/main/docs/software-supply-chain.html).

A Docker image packages an application and its runtime, and a container is an instance running that image. Tags can move; immutable digests identify specific image contents. Docker Compose configures services, networks, volumes, and resource limits. Removing a container can remove its writable-layer data; persistent mutable databases need external volumes and backups. The Next.js RAG application runs on DigitalOcean, and Traefik routes HTTPS to the container. The static portfolio is independently hosted on GitHub Pages; GitHub Pages does not execute the RAG backend. The RAG vector database is prebuilt into the image, so source updates require rebuilding and redeploying the image.

## Continuous integration, delivery, and Git
Sources: [CI/CD and Software Supply Chains](https://github.com/FangzeW1/portfolio-research/blob/main/docs/software-supply-chain.html) and [Version Control and Collaborative Development](https://github.com/FangzeW1/portfolio-research/blob/main/docs/version-control.html).

Git commits represent snapshots; branches isolate work; pull requests collect review and automated checks. Resolve merge conflicts preserving both changes, and verify tests after a merge. GitHub Actions can check code and publish images to GHCR. **Publishing a container image is not deploying it**. Digest-pinned deployment identifies the exact artifact in use, while security scanning can detect known dependency vulnerabilities but does not establish absence of risk. Peer review, CI, and a functioning live endpoint are separate evidence categories.

## Research and implementation boundaries
The knowledge explorer is an individual IS373 project. ATLAS is an individual IS218 creative project; Bench & Bolt is an IS218 group project. **Implemented in RAG:** Markdown ingestion, MiniLM embeddings, embedded LanceDB search, Groq SSE generation, Stop control, numbered expandable evidence, and browser-session conversation history. **Implemented in other projects:** ATLAS account/persistence and employer-source analysis; Bench & Bolt Flask/SQLite coordinator workflows. **Research or proposed only:** MCP agent integrations and the eBay example, the historical TaskNest design, hybrid/graph RAG retrieval, and persistent personalized RAG conversations.
