# Museum RAG service

NestJS service for ingesting public CMS artifacts into Qdrant and answering museum questions with Gemini.

## Run locally
```bash
cp .env.example .env
pnpm install
pnpm start:dev
```
Required services: CMS public API, Qdrant, Redis (history is optional). Keep API keys in this app's `.env`; never commit it.

## Endpoints
- `GET /rag/health`
- `POST /rag/chat` body: `{ "question": "...", "chatId": "...", "mode": "artifact_only", "artifactId": "..." }`

## Important integration notes
- The CMS client reads only public artifact endpoints.
- Verify the CMS's actual public response shape and publication identifiers before production deployment.
- Current starter sync performs a basic full scan and embedding/upsert. A production reconciler should track publication revisions, atomically upsert all chunks before deleting previous vectors, and remove vectors for unpublished artifacts.
- The current Qdrant adapter uses random point IDs; replace with deterministic UUIDv5 IDs for idempotent sync.
- Add a protected admin/internal sync endpoint or queue if manual sync is needed; do not expose it publicly.
- Configure locale-specific collections or payload filters before indexing both vi/en.
- Review Gemini model names and embedding dimensions against the models available to your account.
- Redis chat history is stored with TTL; answer generation currently does not inject prior turns into the prompt.
- Publication guard rechecks CMS list before returning retrieved chunks; optimize with a short cache if needed, without allowing stale unpublished content.
