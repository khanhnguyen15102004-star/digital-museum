// Gọi Gemini qua REST. Key chỉ nằm ở server, gửi bằng header.
export async function gemini<T>(key: string, model: string, method: string, body: unknown): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(60_000),
    });
    if (response.ok) return (await response.json()) as T;
    // Quá tải tạm thời (500/503) thì đợi rồi thử lại.
    if ((response.status === 500 || response.status === 503) && attempt < 3) {
      await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
      continue;
    }
    throw new Error(`Gemini ${method} (${model}) failed: ${response.status} ${(await response.text()).slice(0, 300)}`);
  }
}
