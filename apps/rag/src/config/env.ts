export function validateEnv(config: Record<string, unknown>) {
  const required = ['CMS_BASE_URL', 'QDRANT_URL', 'GEMINI_API_KEY'];
  for (const key of required) {
    if (!config[key]) throw new Error(`Missing required environment variable: ${key}`);
  }
  const port = Number(config.PORT ?? 8090);
  const dim = Number(config.EMBEDDING_DIM ?? 768);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT is invalid');
  if (!Number.isInteger(dim) || dim <= 0) throw new Error('EMBEDDING_DIM is invalid');
  return { ...config, PORT: port, EMBEDDING_DIM: dim };
}