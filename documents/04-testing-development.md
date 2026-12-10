# Testing, Development, and Project Contributions

## Project ownership and evaluation scope
This knowledge explorer is an individual IS373 RAG project. Its automated retrieval evaluation checks whether expected evidence appears among retrieved passages; that does not demonstrate that Groq's generated responses are correct. Generated-answer accuracy, project attribution, unsupported claims, and navigation suggestions require separate checks against model output and the approved destination registry.

## Historical evaluation

The original TaskNest RAG prototype was manually evaluated on November 12, 2026. Five questions covered logout behavior, administrator access, narrow-screen testing, unimplemented assignment storage, and an unsupported question about paying customers. All five were recorded as passing in research/evaluation.md.

## Interpretation of historical results

The five historical checks demonstrated basic retrieval and answer generation for the original corpus. They were manual observations, not automated tests or proof of general reliability. They do not establish the accuracy of the replacement portfolio knowledge base.

## Historical chunking limitation

The original TaskNest documents were short enough to produce one chunk per document. Consequently, the original evaluation did not meaningfully exercise overlapping chunk boundaries. The expanded portfolio corpus provides an opportunity to examine retrieval across longer documents.

## Deployment verification

The application was packaged into a Docker image and deployed using existing DigitalOcean and Traefik infrastructure. Previous deployment checks confirmed that the hosted interface could receive questions and return responses. This does not establish uninterrupted service availability.

## Development workflow

Development uses Ubuntu WSL, VS Code, Git, GitHub, and feature branches. Changes are reviewed before merging into the main branch. The container build and deployment workflow separates application development from the running demonstration environment.

## AI-assisted development

AI assistance is used for implementation, documentation, troubleshooting, and planning. The project owner remains responsible for selecting requirements, reviewing changes, checking technical claims against implementation, running verification steps, and interpreting results.

## Improvement rationale

The original RAG application answered questions about TaskNest as a standalone experiment. The portfolio knowledge explorer changes its purpose by providing technical information about the portfolio itself. This improvement reuses the existing retrieval and deployment architecture rather than introducing unnecessary infrastructure.

## Peer feedback

A peer requested a direct authorization source link beneath the original portfolio walkthrough screenshot. The link was added to improve evidence accessibility. The replacement corpus requires updated source links and a new reviewer retry before the revised improvement can be considered peer-verified.

## Replacement corpus verification plan

Verification should confirm successful ingestion, relevant retrieval, technically supported answers, insufficient-evidence behavior, accessible source documents, and successful deployment. Results should be recorded after execution rather than assumed from the historical experiment.

## Evidence locations

Historical evaluation: research/evaluation.md
Research decisions: research/research.md
Original experiment evidence: research/RAG-PLAN-EVIDENCE.md
Historical source documents: archive/tasknest-documents/
Implementation history: Git commits and pull requests

## December 9 streaming overhaul verification
Local verification of commit a90a3ff recorded a successful TypeScript check and production build. The preceding revision passed 16 automated tests and ESLint; ingestion generated 61 chunks from seven Markdown documents. Streaming tests cover incremental token callbacks, normal completion, missing evidence, early EOF, provider errors, truncation and extra content after completion. These results precede subsequent corpus and conversation-history changes. They do not establish live model answer quality or deployment success.
