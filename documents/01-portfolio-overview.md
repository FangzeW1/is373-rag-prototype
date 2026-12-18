# Portfolio Technical Overview

## Projects, AI experience and technical skills

Fangze Wang demonstrates AI application engineering through two individual projects: ATLAS (IS218), which discovers employer-hosted opportunities and offers optional AI-assisted, evidence-grounded career analysis, and the Portfolio Technical Knowledge Explorer (IS373), which uses Markdown retrieval, MiniLM embeddings, LanceDB and Groq to answer portfolio questions with inspectable evidence. ATLAS covers registered employers only; it does not establish that listings are absent from other job boards.

Other portfolio projects include Bench & Bolt (IS218 team project, Flask and SQLite staff repair workflow), Career Pathway Explorer (IS373 team project, source-grounded career research and interest matching), Sigils (personal browser-based collectible emblem game with original artwork, rituals, rarity-based draws and audio), and an older calculator deployment exercise using Docker and Traefik. These demonstrate web development, collaboration, verification and deployment; they are not all AI projects.

## Purpose

This portfolio demonstrates practical software engineering, AI application development, deployment, and technical research through NJIT coursework and personal projects. Working implementations are distinguished from proposed ideas and research experiments.

## Portfolio website

The portfolio is a static website built with HTML, CSS, and JavaScript and hosted through GitHub Pages. Its source repository is FangzeW1/portfolio-research. The static website does not directly execute server-side AI models.

## Portfolio Technical Knowledge Explorer

The knowledge explorer is Fangze Wang's individual IS373 project, not a group assignment. The knowledge explorer is a retrieval-augmented generation (RAG) application that answers technical questions using project-owned documentation. It is maintained in the separate FangzeW1/is373-rag-prototype repository and hosted on DigitalOcean. The portfolio embeds its interface.

The explorer prefers paragraph and sentence boundaries when chunking documents, with word-boundary fallback for longer passages. Retrieved evidence is grouped into expandable panels by source document, with a passage count, numbered passages, basic Markdown formatting, and one link to the full document per source.

## Professional contact
Visitors can request Fangze's resume privately through the portfolio Contact page by choosing "Resume request" and submitting the form. The resume is not offered as a public download.

## Separation of services

The portfolio and RAG application have separate deployment environments. GitHub Pages serves the portfolio's static content, while a Docker container runs the Next.js application on DigitalOcean. This separation allows the AI application to be updated independently of the portfolio website.

## Featured applications

ATLAS is Fangze Wang's individual IS218 creative project; it discovers employer-hosted opportunities across industries and provides optional evidence-grounded AI career analysis. Bench & Bolt is a team-built staff repair inquiry application with persistent SQLite storage and controlled status transitions. Sigils is a personal creative project, separate from the coursework, and Career Pathway Explorer is a team project with an enhanced learning dashboard. See 06-atlas.md, 07-bench-bolt.md, 10-career-pathway-explorer.md and 11-sigils.md for details.

## Calculator deployment

The calculator project demonstrates deployment of a pinned container image to existing server infrastructure using Docker and Traefik. Its documented checks include HTTPS connectivity, API responses, and neighboring service availability. It is a deployment exercise rather than a new infrastructure implementation.

## Historical TaskNest experiment

TaskNest was the subject of the original RAG experiment. Five short Markdown documents described its overview, authentication, authorization, testing, and limitations. These original documents are preserved in archive/tasknest-documents alongside their manifest.

The portfolio knowledge explorer reuses the original RAG architecture with a new technical documentation corpus.

## Career direction

The portfolio investigates AI application engineering and forward-deployed engineering. Its technical projects explore skills relevant to these roles, including application integration, document retrieval, deployment, verification, and communicating engineering decisions.

## Celestial portfolio visual design
The static portfolio's December 2026 redesign uses a restrained celestial and mechanical visual language rather than a realistic, dense starfield. The homepage features a portrait and introduction, an interactive orbiting project constellation centered on the featured ATLAS application, GitHub and LinkedIn planet-shaped links, a prominent ATLAS preview, and subtle celestial decorations. Projects are presented through a screenshot-based showcase with case study and demo links. Mobile layouts prioritize the introduction and featured project. Constellations and decorative motion are subordinate to readable text and usable project links. Layout changes account for mobile navigation and smaller screens, and animations should honor the browser's reduced-motion preference. These elements are implemented using static HTML, CSS, SVG and JavaScript in the portfolio repository; the separate RAG chat interface uses a complementary, warm celestial-inspired theme. Source: [portfolio homepage implementation](https://github.com/FangzeW1/portfolio-research/blob/main/docs/index.html) and [projects page implementation](https://github.com/FangzeW1/portfolio-research/blob/main/docs/projects.html).
