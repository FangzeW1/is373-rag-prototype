# Technical Research: RAG, Vectors, and Graphs

> Historical research: This page documents the original TaskNest RAG experiment. Its corpus is preserved in the [TaskNest archive](https://github.com/FangzeW1/is373-rag-prototype/tree/main/archive/tasknest-documents).

**Research date:** November 12, 2026  
**Status:** Local vector RAG implementation complete; initial manual checks recorded. Keyword/graph comparisons and systematic evaluation remain planned.

**[RAG chatbot project and local setup](https://github.com/FangzeW1/is373-rag-prototype#run-locally)** · [Source evidence and retrieval comparisons](https://github.com/FangzeW1/is373-rag-prototype/blob/main/research/RAG-PLAN-EVIDENCE.md) · [Evaluation](/evaluation)

## Research question

How can a small collection of permitted documents support accurate answers with inspectable source evidence?

## What is RAG?

Retrieval-augmented generation (RAG) combines information retrieval with a language model. Instead of relying only on information learned during training, the application retrieves relevant passages and provides them as context for generating an answer.

Retrieval does not guarantee accuracy. The application must show the retrieved evidence and evaluate whether the answer is actually supported.

## Vector databases

A vector database stores embeddings, which are numerical representations of text or other data.

**Implemented vector retrieval process:**
1. Split documents into chunks.
2. Generate an embedding for each chunk.
3. Store embeddings with source metadata.
4. Embed the user's question using a compatible embedding model.
5. Retrieve similar chunks.
6. Give relevant passages to the generation model.

**Strength:** Can retrieve semantically similar wording, even without exact keyword matches.

**Limitation:** Similarity does not guarantee factual relevance or correct relationships.

## Graph databases

A graph database represents entities as nodes and relationships as edges.

Example grounded in [the TaskNest authorization source](https://github.com/FangzeW1/is373-rag-prototype/blob/main/archive/tasknest-documents/03-authorization.md): `Member → denied access to → Administrator API`. This is a proposed graph representation, not an implemented graph database.

**Strength:** Explicit relationships can help answer multi-entity questions.

**Limitation:** Entity extraction, relationship modeling, and evidence maintenance add complexity.

## Architecture decision

**Selected and implemented: vector retrieval using LanceDB for the first prototype.**

The initial corpus is small and consists mainly of short technical documents. Vector retrieval is a practical first experiment for paraphrased questions. A graph database is not necessary for the initial implementation.

Graph retrieval remains an alternative worth testing if relationship-based questions perform poorly.

This is a design hypothesis, not an experimentally validated conclusion.

## Keyword baseline

A simple keyword search will provide a comparison against vector retrieval.

We will compare whether each method retrieves the expected evidence for exact-term, paraphrased, and relationship questions.

## ETL and content import

ETL means extract, transform, and load.

1. Extract text from permitted source documents.
2. Clean whitespace and unwanted formatting.
3. Normalize document identifiers.
4. Deduplicate repeated content.
5. Split content into chunks.
6. Store chunks and source metadata.
7. Generate and store embeddings.

Currently each stored chunk has an ID, filename, text and embedding. A separate source manifest, version hashes and deduplication are planned, not implemented. Reimporting rebuilds the LanceDB table.

## Chunking

**Option A:** Fixed-size chunks with overlap.

**Option B:** Paragraph- or heading-aware chunks.

We implemented fixed-size 650-character chunks with 100-character overlap. Paragraph-aware splitting remains an alternative to compare on longer documents.

Metadata should preserve document ID, heading, chunk ID, and source location.

## Embeddings

An embedding model converts text into a vector.

The same compatible embedding model must be used for both stored chunks and user questions.

The implementation uses `Xenova/all-MiniLM-L6-v2` with mean pooling and normalized 384-dimensional embeddings for both ingestion and questions.

## Answer generation

The generation model will receive the question and retrieved passages, with instructions to answer only when the supplied evidence supports the response.

The interface should display source references and acknowledge insufficient evidence rather than inventing an answer.

## Security and operations

- Use only permitted, non-sensitive documents.
- Keep API credentials in server-side environment variables.
- Restrict document imports to authorized users.
- Keep database services private.
- Apply public request limits.
- Record model and hosting costs.
- Avoid treating retrieved documents as trusted instructions.

## Primary references

- [Original RAG paper — Lewis et al. (2020)](https://arxiv.org/abs/2005.11401)
- [Chroma documentation](https://docs.trychroma.com/)
- [Neo4j documentation](https://neo4j.com/docs/)
- [Sentence Transformers documentation](https://sbert.net/)
- [OWASP: LLM Prompt Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html)

These references are starting points. Specific implementation claims and compatibility must be checked against the selected versions.
