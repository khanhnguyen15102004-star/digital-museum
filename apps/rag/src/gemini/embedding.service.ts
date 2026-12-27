import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { gemini } from './gemini.api';

@Injectable()
export class EmbeddingService {
  constructor(private readonly config: ConfigService) {}

  embedDocument(title: string, text: string) {
    return this.embed(`title: ${title} | text: ${text}`);
  }

  embedQuery(text: string) {
    return this.embed(`task: question answering | query: ${text}`);
  }

  private async embed(text: string): Promise<number[]> {
    const result = await gemini<{ embedding: { values: number[] } }>(
      this.config.get<string>('GEMINI_API_KEY')!,
      this.config.get<string>('GEMINI_EMBED_MODEL', 'gemini-embedding-2'),
      'embedContent',
      { content: { parts: [{ text }] }, output_dimensionality: Number(this.config.get('EMBEDDING_DIM', 768)) },
    );
    return result.embedding.values;
  }
}
