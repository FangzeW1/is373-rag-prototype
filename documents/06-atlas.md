# ATLAS — Opportunity Discovery and Analysis

## Ownership and purpose
ATLAS is Fangze Wang's **individual IS218 creative project**, not an IS218 group assignment. The project owner designed and built the ATLAS application. Do not attribute its design, features, profile persistence or job discovery to unnamed teammates or a project team.

## Purpose and discovery
ATLAS helps people discover employers they did not know to search for, across industries rather than only technology companies. It discovers opportunities from registered employer-hosted Lever, Greenhouse and Ashby job boards across industries. It helps visitors find unfamiliar employers and potentially overlooked internships or jobs; this is its central purpose. Visitors can filter by industry, role keywords, location, employment type and workplace type. Coverage is limited to registered employers and is not exhaustive.

## Architecture
Next.js and TypeScript implement the interface and server APIs. Groq performs on-demand career relevance analysis. Better Auth manages accounts and sessions; SQLite stores private saved opportunities and signed-in career profiles. Docker packages the application, GitHub Actions verifies and publishes images to GHCR, and DigitalOcean and Traefik provide hosting and HTTPS.

## Evidence and analysis
The analysis endpoint retrieves a current listing from its registered provider rather than accepting a caller-supplied description. AI analysis is separated from deterministic deadline evidence and application-page availability checks. Availability evidence does not guarantee that an employer is still hiring. Missing or uncertain metadata should not be represented as confirmed.

## Employer discovery versus optional career profiles
Employer discovery is independent of career-profile persistence. The discovery catalogue comes from registered employer boards, not users' private profiles. A signed-in visitor may separately save a personal career profile to personalize an explicitly requested relevance analysis. That optional feature does not provide the employer data, curate the listings or imply any collaborating development team. Never describe career-profile saving as the mechanism by which ATLAS discovers employers.

## Privacy and persistence
Signed-out profiles remain temporary; signed-in profile edits autosave and can be deleted. Profile details are sent to Groq only on explicit analysis requests. Saved listings are private snapshots and may become stale. SQLite is stored on a persistent private volume. Email ownership verification and password recovery are not implemented.

## Limitations and references
The app runs as a single instance on a resource-constrained shared host. AI analysis may be inaccurate; verify requirements with employers. Source: [ATLAS README](https://github.com/FangzeW1/atlas/blob/main/README.md), reviewed December 9, 2026. [Live application](https://atlas.fwang-is373.lol/).

## Evolution and historical scope
The December 6 initial release used two Lever boards (Duetti and Syntax Data) and temporary profiles. The original case study and its 46-test result describe that historical release, not the expanded December 9 implementation. Current discovery supports Lever, Greenhouse and Ashby and private persistent profiles. The objective is discovery of unfamiliar employers across industries, not comprehensive aggregation of every vacancy.

## Account safeguards and profile persistence
Better Auth uses scrypt password hashes and database-backed sessions. Production cookies are Secure, HttpOnly and SameSite=Lax. Sessions expire seven days after sign-in and sign-out revokes the current session. Account writes require JSON and the configured origin. Private saved opportunity snapshots remain available even if the source posting disappears. Signed-in profile edits autosave after a debounce; versioned writes reject stale updates. Signed-out profile edits remain in page memory. Numbered SQLite migrations are applied transactionally before starting an upgraded release.

## Analysis and deployment trade-offs
The analysis API accepts a registered provider, employer and listing identifier, plus an optional career profile. It fetches source content itself and validates supporting excerpts. Analysis is on demand rather than bulk, with two concurrent analyses and ten accepted requests per minute per process. This controls cost and load on the shared host. Production uses a persistent SQLite volume and manually deployed GHCR images; GitHub Actions checks tests, types, lint, image smoke tests and security scans. Historical verification results must not be treated as current test counts.

## Classification and provenance
ATLAS separates employment type (Internship, Full-time, Part-time, Contract, Temporary) from workplace arrangement (remote, hybrid, on-site). The current classifier first normalizes recognized provider fields; when a provider value is absent, it considers explicit role-title labels, location labels for workplace arrangement, and narrowly worded description statements. An internship title can indicate Internship; a standalone Hybrid label in a job title can indicate hybrid, but phrases such as "hybrid cloud" and "remote sensing" must not be mistaken for workplace labels. Contradictory fallback evidence produces an unknown classification with a conflict indicator rather than an invented definitive value. The interface should not imply a field is confirmed when it is unknown. Source: [ATLAS classification implementation](https://github.com/FangzeW1/atlas/blob/main/src/lib/classification.ts).

## Deadline detection and availability
ATLAS identifies employer-published application deadlines using contextual phrases and valid dates, rather than treating arbitrary dates as application closing dates. It distinguishes explicit closing dates, priority consideration deadlines, conditional dates, rolling admissions and open-until-filled statements; missing deadline evidence remains not detected. Dates without a published year are not assigned a guessed year. Greenhouse individual-job records can expose a structured `application_deadline` UTC timestamp even when the job description does not contain a deadline. Discovery limits optional Greenhouse detail requests to 80 selected jobs per board, with four simultaneous calls and a 60-minute success cache; this is partial coverage, not proof that remaining jobs have no deadlines. A confirmed upcoming deadline requires explicit evidence and a full dated value. A priority deadline is not a guaranteed final closing date. Availability checks are separate and do not guarantee acceptance. Source: [ATLAS deadline implementation](https://github.com/FangzeW1/atlas/blob/main/src/lib/deadline.ts) and [deadline-source decision record](https://github.com/FangzeW1/atlas/blob/main/docs/deadline-source-evaluation.md). The December 9 decision record explicitly says a count of actual deadline-bearing live jobs was not yet measured and does not establish that the aspirational 100-opportunity target was reached.
