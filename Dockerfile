FROM node:22-bookworm-slim
WORKDIR /app/chat
ENV NEXT_TELEMETRY_DISABLED=1
COPY chat/package*.json ./
RUN npm ci
COPY chat/ ./
COPY documents/ /app/documents/
RUN node scripts/ingest.mjs
RUN npm run build
ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm","run","start","--","-H","0.0.0.0"]
