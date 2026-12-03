# RAG Architecture and Engineering Decisions

## Retrieval-augmented generation

RAG combines information retrieval with language model generation. Instead of relying entirely on the model's training knowledge, the application retrieves relevant passages from a controlled collection of technical documents and supplies them as context.

## Document ingestion

The Node.js ingestion script at chat/scripts/ingest.mjs reads Markdown files directly inside the documents directory. Each file is divided into chunks of up to 650 characters with 100 characters of overlap. Overlap helps preserve context across chunk boundaries.

## Embedding model

The application uses Xenova/all-MiniLM-L6-v2 through Hugging Face Transformers. It generates normalized 384-dimensional embeddings using mean pooling. Both document chunks and user questions use the same embedding model so their vectors can be compared.

## Vector database selection

LanceDB was selected because the initial corpus was small and consisted primarily of technical prose. Vector retrieval supports semantically similar questions even when the wording differs from the original documents. An embedded database also avoids maintaining a separate database server.

## Alternatives considered

Keyword retrieval is useful for exact terms but may struggle with paraphrased questions. Graph retrieval explicitly represents relationships between entities but introduces additional modeling and maintenance work. Neither alternative has been systematically benchmarked against the implemented vector approach.

## Stored data

Each LanceDB row contains a chunk identifier, source filename, original chunk text, and embedding vector. The ingestion script drops and recreates the documents table when reimporting the corpus. This prevents outdated chunks from remaining after documents are replaced.

## Question processing

The Next.js API route embeds the user's question and searches LanceDB for the three nearest chunks. Retrieved passages are formatted with their source filenames and included in the generation request.

## Answer generation

The application sends the question and retrieved context to Groq's openai/gpt-oss-20b model. The system prompt instructs the model to answer only from supplied evidence and acknowledge insufficient information. Responses are streamed to the browser rather than waiting for the complete answer.

## Source transparency

The API appends the unique filenames of retrieved documents to the response. These filenames identify retrieval results, not independently verified claim-level citations. Visitors can inspect the original Markdown documents to determine whether an answer is supported.

## Implementation references

Ingestion: chat/scripts/ingest.mjs
Retrieval and generation: chat/src/app/api/chat/route.ts
Browser interface: chat/src/app/page.tsx
Source inventory: documents/manifest.json
