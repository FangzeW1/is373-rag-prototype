# Bench & Bolt — Repair Inquiry Queue

## Purpose and workflow
Bench & Bolt is Fangze Wang's IS218 **group project** (distinct from his individual IS218 ATLAS creative project) and was developed with teammates. The application serves a fictional bike repair shop using synthetic customer data. Staff enter a rider label, bike type, problem description and optional preferred day. The saved inquiry appears in a persistent queue and detail view. Pending review can become Accepted or Declined; only Accepted can become Completed. Invalid transitions leave the record unchanged. A follow-up flag is editable only while pending. Preferred days are not confirmed appointments; the app does not schedule visits, process payments or send notifications.

## Architecture and security
Python Flask serves Jinja templates, HTML, CSS and JavaScript. SQLite persists inquiries and transaction-backed status updates. Coordinator authentication protects inquiry routes; writes require CSRF tokens. Flask signed sessions, Werkzeug scrypt password hashes and SQLite-backed login throttling provide safeguards. Docker runs a non-root Gunicorn worker behind Traefik HTTPS with a persistent SQLite volume and a 192 MiB app memory limit.

## Individual contributions
FangzeW1 implemented the application foundation, shared inquiry services, database, coordinator authentication, sessions, CSRF, login throttling, deployment and CI; prepared discovery and specification; integrated teammate work and verified the inquiry lifecycle. Fangze also implemented the final workshop-themed responsive interface, illustrated bicycle landing page and clearer staff access points in PR #15, and reviewed intake usability and database-validation improvements. Joseph Bradley developed the intake interface and validation feedback; Josh Mathai developed the queue/detail workflow, status actions and follow-up functionality. Independent testing contributions should only be credited when documented.

## Verification
The integrated build recorded 123 passing automated tests and was deployed December 7, 2026. Health, HTTPS, SQLite integrity and the follow-up migration were checked. A December 9 interface update passed PR and image CI and was deployed and browser-checked; it did not change the core backend. Automated verification is not proof of customer acceptance. Source: [Bench & Bolt README](https://github.com/FangzeW1/Group-Customer-Studio/blob/main/README.md), reviewed December 9, 2026. [Live application](https://bench-bolt.fwang-is373.lol/).
