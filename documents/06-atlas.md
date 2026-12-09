# ATLAS — Opportunity Discovery and Analysis

## Purpose and discovery
ATLAS helps people discover employers they did not know to search for, across industries rather than only technology companies. It retrieves public employer-hosted recruitment boards from Lever, Greenhouse and Ashby. Visitors can filter by industry, role keywords, location, employment type and workplace type. Coverage is limited to registered employers and is not exhaustive.

## Architecture
Next.js and TypeScript implement the interface and server APIs. Groq performs on-demand career relevance analysis. Better Auth manages accounts and sessions; SQLite stores private saved opportunities and signed-in career profiles. Docker packages the application, GitHub Actions verifies and publishes images to GHCR, and DigitalOcean and Traefik provide hosting and HTTPS.

## Evidence and analysis
The analysis endpoint retrieves a current listing from its registered provider rather than accepting a caller-supplied description. AI analysis is separated from deterministic deadline evidence and application-page availability checks. Availability evidence does not guarantee that an employer is still hiring. Missing or uncertain metadata should not be represented as confirmed.

## Privacy and persistence
Signed-out profiles remain temporary; signed-in profile edits autosave and can be deleted. Profile details are sent to Groq only on explicit analysis requests. Saved listings are private snapshots and may become stale. SQLite is stored on a persistent private volume. Email ownership verification and password recovery are not implemented.

## Limitations and references
The app runs as a single instance on a resource-constrained shared host. AI analysis may be inaccurate; verify requirements with employers. Source: [ATLAS README](https://github.com/FangzeW1/atlas/blob/main/README.md), reviewed December 9, 2026. [Live application](https://atlas.fwang-is373.lol/).
