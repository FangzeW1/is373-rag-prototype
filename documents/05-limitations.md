# Limitations, Trade-offs, and Future Improvements

## Retrieval accuracy

Vector similarity does not guarantee factual relevance. The application retrieves up to eight nearest candidates and selects up to five distinct passages without an explicitly implemented minimum relevance threshold. Irrelevant passages may therefore be retrieved when a question falls outside the knowledge base.

## Insufficient evidence

The system prompt instructs the model to acknowledge unsupported questions. However, this is a model instruction rather than a deterministic factual verification mechanism. The application cannot guarantee that every generated statement is supported by evidence.

## Source attribution

Retrieved filenames show which documents contributed context to the generation request. They do not identify the exact supporting passage for each claim. More precise attribution would require additional source metadata, passage references, and verification.

## Chunking trade-offs

The earlier fixed-size character splitter could divide words and sentences. The current ingestion prefers paragraph and sentence boundaries, falls back to word boundaries, and separates Markdown sections, targeting 1100 characters without overlap; very long individual words may exceed the target chunk size rather than being split.

## Retrieval alternatives

The current implementation uses vector retrieval only. Keyword, graph, and hybrid retrieval have been researched but have not been systematically compared through implemented benchmarks. The selected architecture is a practical design choice rather than a proven optimal solution.

## Knowledge freshness

The application answers using its imported documentation rather than live repository inspection or internet search. Information can become outdated when implementation changes are not reflected in the source documents and deployed vector database.

## Operational availability

The demonstration runs on a resource-constrained shared virtual server and depends on an external model provider. Cold starts, resource contention, network failures, and provider limits can affect responsiveness. It is not designed as a high-availability production service.

## Rate-limiting limitations

The application's concurrency and hourly request counters are stored in process memory. Restarting the process resets them. The hourly limit is shared by requests handled by that process rather than maintained separately for each authenticated visitor.

## Security limitations

Prompt instructions and controlled source documents reduce some risks but do not eliminate prompt injection or hallucination. The application is a public educational demonstration, not a system intended to process confidential information.

## Evaluation limitations

Historical manual checks cover only a small collection of questions. Broader evaluation should measure retrieval relevance, answer correctness, unsupported-question handling, and consistency across paraphrased questions.

## Future improvements

Potential improvements include improved section metadata, exact passage references, relevance thresholds, retrieval benchmarks, structured evaluation cases, and operational monitoring. These are possible extensions, not currently implemented capabilities.
