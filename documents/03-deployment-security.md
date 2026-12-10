# Deployment, Infrastructure, and Security

## Hosting architecture

The RAG application runs inside a Docker container on a DigitalOcean virtual server. Traefik acts as a reverse proxy, routing HTTPS requests for the RAG hostname to the application's internal port 3000. The portfolio website is hosted separately through GitHub Pages.

## Container build

The Dockerfile uses Node.js 22 on Debian Bookworm Slim. It installs dependencies with npm ci, copies the application and source documents, executes the ingestion script, and builds the Next.js application. The resulting image contains the generated vector database.

## Release workflow

GitHub Actions builds the Docker image and publishes it to GitHub Container Registry. The deployment uses ghcr.io/fangzew1/is373-rag-prototype:demo. The server retrieves the updated image and recreates the application container through Docker Compose.

## Updating the knowledge base

The vector database is generated during the Docker image build. Updating the Markdown files therefore requires rebuilding and redeploying the image. Editing documents on GitHub alone does not update the running chatbot's knowledge base.

## Network isolation and HTTPS

The application joins an existing Docker proxy network. Traefik routes requests to the container without requiring a separately published application port in the Compose configuration. TLS is configured through the existing Let's Encrypt certificate resolver.

## Resource constraints

The deployment uses a small DigitalOcean server with 1 GB of RAM and 2 GB of configured swap. The RAG container has a 700 MB memory limit and a 1500 MB combined memory and swap limit. These constraints make lightweight retrieval and restricted concurrency important.

## Credential protection

The Groq API key is supplied through a private server-side environment file. The Next.js API reads the key from its environment. Browser clients do not need the credential. Real API keys must never be committed to the repository or included in the knowledge base.

## Application request safeguards

The application permits one active generation request at a time and up to 30 accepted requests per hour per running application process. Questions are limited to 2000 characters, and raw request bodies exceeding 12000 characters are rejected.

## Generation safeguards

The Groq request uses a 60-second timeout and a maximum generation budget of 800 tokens. These restrictions help control resource consumption and external API usage. They do not guarantee a particular response time or availability level.

## Reverse proxy rate limiting

The proposed release configuration routes `/api/` separately from the public frontend. It limits the API route to an average of six requests per minute with a burst of three, while allowing an average of 120 frontend requests per minute with a burst of 60. The one-generation concurrency limit and 30 accepted generations/hour remain in-process safeguards. These proxy values must be verified against the actual production Compose file before a release; repository configuration alone does not establish what is deployed.

## Permitted information

The knowledge base consists of project-owned, non-sensitive technical documentation. The system prompt treats retrieved document content as evidence rather than instructions. The application does not provide a public document upload feature.

## Deployment references

Container build: Dockerfile
Deployment configuration: compose.demo.yml
Image publishing: .github/workflows/build-demo.yml
Application safeguards: chat/src/app/api/chat/route.ts
