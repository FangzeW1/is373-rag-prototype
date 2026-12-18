# Career Pathway Explorer — IS373 Group Content System

## Project and ownership
Career Pathway Explorer is a **group IS373 project** for undergraduate IT students, distinct from Fangze Wang's individual IS373 Portfolio Technical Knowledge Explorer (RAG chatbot), individual IS218 ATLAS project, and IS218 group Bench & Bolt application. The group repository is https://github.com/edgaroj52218/is373-group-content-system and identifies Mohamad Hammoudeh, Edgar Ojeda and Fangze Wang as team members.

## Student purpose and flow
A student enters interests such as network troubleshooting or helping people with computers, sees up to three matching published career pathways, reads a matched-section explanation, and opens original sources (currently BLS occupational material). Students decide whether a suggested occupation merits further research by reading the explanation and checking the supporting source; a match is not an employment or admissions recommendation.

## Implemented architecture
The team uses Python FastAPI for the API, SQLite for storage, and section-level TF-IDF vectors with cosine similarity for ranked interest matching. The /api/match endpoint returns published pathways above a 0.06 similarity threshold, up to three results. It also offers /api/pathways, /api/sources, /api/import-record, and /api/chunks/{chunk_id:path} for inspection. Edgar's student-facing HTML/CSS/JavaScript UI is served from the FastAPI application. The enhanced frontend adds a dashboard, career comparison and browser-local planning without replacing the original matching backend. This is **not** the LanceDB, MiniLM, Groq, or streaming architecture of Fangze's separate RAG chatbot, and is **not** the ATLAS opportunity discovery implementation.

## Content and publication
The importer validates registered source citations and pathway metadata and creates section-level vectors in SQLite. Content carries draft, approved or published status; matching excludes non-published pages. Published pages must name a reviewer other than the author. Independent GitHub PR review records the evidence and corrections; importer checks metadata, not the authenticity of a reviewer or truth of a citation. Registered career sources use the U.S. Bureau of Labor Statistics.

## Fangze's specific contributions
Fangze prepared the pull-request review template and the documented editorial/review-and-publication workflow, including citation verification, review evidence, correction and merge procedures. He authored two pathway drafts in the group repository: **Data Analyst** (mapped to related BLS Data Scientists and Operations Research Analysts profiles) and **Cloud Engineer** (mapped to related BLS Computer Network Architects). Both are now published with independent reviewer metadata naming Mohamad Hammoudeh. Fangze also contributed final integration, independent backup deployment and dashboard/learning-workspace enhancements, preserving the team's original sources, content, retrieval and publication rules. The team README also records Fangze's hosted search verification and his report of an inappropriate match for the input “walking” in issue #5. His contributions should not be conflated with Mohamad's importer, matching and hosting work or Edgar's student frontend.

## Teammates' contributions
Mohamad handles source registration, import, TF-IDF matching API, backend hosting, and the SOC Analyst and IT Support content. Edgar handles the student search UI, explanations, source links and keyboard/phone usability, with network administration and software development career pages. Ownership is described in the group README and is not proof that every planned acceptance check passed.

## Enhanced student dashboard (December 2026)
Students can browse all six published career pathways, discover matches through interests or guided activities, and compare up to three careers on education, outlook, starting skills and project ideas. The My Roadmap workspace saves careers and tracks eight career-specific steps, a 22-topic four-level skills inventory, optional public project links, and local JSON backup/import and printing. Planning data stays in the browser without accounts. Reviewed occupational claims retain source citations and caveats; illustrative activities are distinct from sourced claims. The original matching and content-review backend remains intact.

## Verification and limitations (checked December 18, 2026)
The group README records a December 9 hosted smoke check: a query about fixing computers and helping people returned an IT Support match with a BLS link. The unrelated word “walking” also triggered an incidental IT Support match and was logged in issue #5. The team subsequently added a guard against incidental single-term matches. All six pathways now have independent-review metadata and published status in the integrated branch. The December 17 CI recorded passing Python and Chromium dashboard checks; the exact deployed revision on each host still requires verification. The enhanced demo is https://pathways.fwang-is373.lol/; original group host is https://pathways.mohammedhammoudeh.duckdns.org/. Do not invent usage counts, validated student outcomes, or completion of acceptance criteria.

## Source references
- [Career Pathway Explorer group README](https://github.com/edgaroj52218/is373-group-content-system/blob/main/README.md)
- [Fangze's content-review workflow](https://github.com/edgaroj52218/is373-group-content-system/blob/main/docs/content-review.md)
- [Data Analyst published pathway](https://github.com/edgaroj52218/is373-group-content-system/blob/main/pathways/data-analyst.md)
- [Cloud Engineer published pathway](https://github.com/edgaroj52218/is373-group-content-system/blob/main/pathways/cloud-engineer.md)
- [Matcher and importer](https://github.com/edgaroj52218/is373-group-content-system/blob/main/app/pathways.py)
- [FastAPI endpoints](https://github.com/edgaroj52218/is373-group-content-system/blob/main/app/main.py)
