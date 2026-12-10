# RAG Architecture and Engineering Decisions

## Project ownership and interface modes
The Portfolio Technical Knowledge Explorer is Fangze Wang's individual IS373 project. It is not a team-created application. The same RAG backend serves a compact floating portfolio assistant (`?compact=1`), a full-size embedded page in the static portfolio (`?embed=portfolio`), and an independently navigable full-size standalone website. Only the floating assistant uses compact styling; both full-size modes retain the retrieval, streaming, Stop and evidence features. Completed conversations are retained in browser session storage when permitted, and the client sends up to five bounded, completed previous exchanges as conversation context.

## Chatbot technology stack and purpose

Next.js, React and TypeScript provide the browser interface and server API; Node.js runs Markdown ingestion and the application. Hugging Face Transformers runs Xenova/all-MiniLM-L6-v2 to create normalized 384-dimensional embeddings. Embedded LanceDB stores and searches vectors locally, without a separate database service. Groq's openai/gpt-oss-20b generates answers from retrieved passages. Docker packages the app and its vector database; Docker Compose recreates the application container on DigitalOcean. Traefik routes HTTPS using Let's Encrypt, and GitHub Actions tests, builds and publishes the image to GitHub Container Registry.

## Retrieval-augmented generation

RAG combines information retrieval with language model generation. Instead of relying entirely on the model's training knowledge, the application retrieves relevant passages from a controlled collection of technical documents and supplies them as context.

## Document ingestion

The Node.js ingestion script at chat/scripts/ingest.mjs reads Markdown files directly inside the documents directory. It separates Markdown sections and targets approximately 1100-character chunks without overlap. Chunk boundaries prefer paragraph breaks, then sentence breaks, and fall back to whitespace between words for long passages. The splitter keeps source text covered and does not divide words; an unusually long single word can produce a chunk longer than the target.

## Embedding model

The application uses Xenova/all-MiniLM-L6-v2 through Hugging Face Transformers. It generates normalized 384-dimensional embeddings using mean pooling. Both document chunks and user questions use the same embedding model so their vectors can be compared.

## Vector database selection

LanceDB was selected because the initial corpus was small and consisted primarily of technical prose. Vector retrieval supports semantically similar questions even when the wording differs from the original documents. An embedded database also avoids maintaining a separate database server.

## Alternatives considered

Keyword retrieval is useful for exact terms but may struggle with paraphrased questions. Graph retrieval explicitly represents relationships between entities but introduces additional modeling and maintenance work. Neither alternative has been systematically benchmarked against the implemented vector approach.

## Stored data

Each LanceDB row contains a chunk identifier, source filename, original chunk text, and embedding vector. The ingestion script drops and recreates the documents table when reimporting the corpus. This prevents outdated chunks from remaining after documents are replaced.

## Question processing

The Next.js API route deterministically resolves project references using up to five bounded prior completed exchanges, embeds the project-qualified question and searches LanceDB for up to eight nearest candidates. For identified projects, it additionally selects relevant chunks from their own documentation and excludes other projects' dedicated documents; up to five distinct passages form the evidence. No extra LLM resolution call is needed. Retrieved passages are formatted with their source filenames and included in the generation request.

## Answer generation

The application sends the question and retrieved context to Groq's openai/gpt-oss-20b model. The system prompt instructs the model to answer only from supplied evidence and acknowledge insufficient information. The server forwards Groq server-sent events to the browser. The browser displays tokens progressively while generation is in progress, and only labels a response complete after a normal provider stop, retrieved-evidence payload and server completion event. Interrupted responses are discarded so partial text is not mistaken for a finished answer.

## Source transparency

The conversational browser interface uses a compact arrow submit control, Enter to submit, Shift+Enter for a new line, a Stop control during generation, and restrained celestial styling. The browser groups retrieved passages by source filename into one expandable panel per document. Each panel shows the passage count, individually numbered passages in their original retrieval order, and one link to the full Markdown document. Basic Markdown formatting is rendered for readability; raw HTML is displayed as text, and links are restricted to safe web or local-reference URLs. The existing disclaimer clarifies that retrieved text is evidence, not a verified claim-level citation.

## Implementation references

Ingestion: chat/scripts/ingest.mjs
Retrieval and generation: chat/src/app/api/chat/route.ts
Browser interface: chat/src/app/page.tsx
Source inventory: documents/manifest.json

## Conversation display and request scope
The revised interface retains completed exchanges and their evidence in browser session storage when permitted. Interrupted answers are discarded and the submitted question can be retried. Each question includes up to five bounded previous completed exchanges for referent resolution. Previous chat turns are context, never documentary evidence; facts still require current retrieved sources. Reloading the page can restore completed history from session storage within the same browser tab, when storage is available. This is not server-side persistent chat storage; it supports lightweight multi-turn contextual retrieval. A visitor may explicitly clear the conversation.

## Retrieval answer to an engineering question
To retrieve passages, the Portfolio Technical Knowledge Explorer first uses Hugging Face Transformers and the Xenova/all-MiniLM-L6-v2 embedding model to convert each user question to a normalized 384-dimensional vector. It performs local LanceDB vector nearest-neighbor search against the chunk embeddings generated during ingestion, takes up to eight candidate passages, removes duplicate source-and-text pairs, and sends up to five distinct passages as context to the Groq language model. This is semantic vector retrieval, not graph traversal or a separate search database service. Different questions can retrieve different source sections; the last five completed browser turns are passed as bounded referent context, not as source evidence.
