# Portfolio Technical Knowledge Explorer — RAG Chatbot

**Course:** IS373 | **Role:** Sole developer

## Problem and solution

Technical information about software projects is often scattered across documents. I built a retrieval-augmented generation (RAG) chatbot that searches my portfolio documentation before answering. Visitors can expand the retrieved passages and open the full source documents.

The project began as a local research prototype using TaskNest documentation. The hosted application uses a portfolio knowledge base covering architecture, deployment, testing, and limitations. The [TaskNest evaluation](research/evaluation.md) records manual checks on the original corpus.

## Implementation and design decisions

Next.js provides the interface and API. The ingestion script splits Markdown by section and uses MiniLM to convert passages into numerical representations called embeddings. The API resolves project-specific follow-up questions using up to five bounded completed exchanges, embeds a clarified question, and searches LanceDB for up to eight nearby candidates. It prioritizes relevant project documents and sends up to five distinct evidence passages to Groq for generation. Conversation history only supplies referent context, not factual evidence.

Vector search helps match questions to passages even when the wording differs. Embedded LanceDB avoids a separate database server. Docker packages the app for DigitalOcean, Traefik handles HTTPS, and GitHub Actions tests, builds, and publishes the container image.

## My contribution and verification

I built the retrieval system, interface, deployment, and portfolio integration. ChatGPT and Codex assisted with implementation, documentation, and troubleshooting. I reviewed changes and checked retrieval and the evidence display, as illustrated in the walkthrough. The repository includes automated tests for chunking and response-stream handling. All 11 local automated tests passed during the December 6, 2026 documentation review. Classmates contributed through peer review.

## Improve and hand off

- A reviewer asked for a walkthrough. I added screenshots showing an answer, its retrieved evidence, and how the app handles an unsupported question. [Issue #2 follow-up](https://github.com/FangzeW1/is373-rag-prototype/issues/2#issuecomment-6955527045)
- Reviewers flagged missing tests in CI, outdated README wording, an unlabeled question field, and partial answers that appeared complete. I added tests before image publishing, clarified the README’s historical context, added a persistent field label, and required stream completion before displaying an answer. [CI #10](https://github.com/FangzeW1/is373-rag-prototype/issues/10), [README #11](https://github.com/FangzeW1/is373-rag-prototype/issues/11), [Accessibility #12](https://github.com/FangzeW1/is373-rag-prototype/issues/12), [Streaming #13](https://github.com/FangzeW1/is373-rag-prototype/issues/13), [Merged PR #14](https://github.com/FangzeW1/is373-rag-prototype/pull/14)

Successful peer retesting has yet to be confirmed.

The [local setup instructions](README.md#run-locally) explain how to run the app. The walkthrough below shows what visitors can try.

## Limitations and future improvements

Answer quality depends on the coverage and accuracy of the source documents. Retrieved passages help visitors check an answer, but individual claims can still be unsupported. I would expand documentation coverage and test answer accuracy systematically on the current corpus.

## Evidence

- [Hosted chatbot](https://rag.fwang-is373.lol)
- [Portfolio walkthrough and screenshots](https://fangzew1.github.io/portfolio-research/rag-chatbot.html)
- [Application source](chat/) and [current knowledge base](documents/)
- [Historical research and design decisions](research/RAG-PLAN-EVIDENCE.md)
- [Automated checks](https://github.com/FangzeW1/is373-rag-prototype/actions)
