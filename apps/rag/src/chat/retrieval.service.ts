import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EmbeddingService } from '../gemini/embedding.service';
import { QdrantService } from '../qdrant/qdrant.service';
import { PublicationGuard } from './publication-guard';

@Injectable()
export class RetrievalService {
  constructor(private readonly embedding: EmbeddingService, private readonly qdrant: QdrantService,
    private readonly guard: PublicationGuard, private readonly config: ConfigService) {}

  async retrieve(question: string, artifactId?: string) {
    const vector = await this.embedding.embedQuery(question);
    // Đang hỏi về đúng một hiện vật ("cái này là gì?") thì không lọc theo điểm.
    const found = await this.qdrant.search(vector, Number(this.config.get('TOP_K', 5)),
      artifactId ? { artifactId } : { minScore: Number(this.config.get('MIN_SCORE', 0.35)) });
    const results = found.map((point) => ({ artifactId: String(point.payload?.artifactId), title: String(point.payload?.title),
      text: String(point.payload?.text), publicationId: String(point.payload?.publicationId ?? '') }));
    return this.guard.filterPublished(results);
  }
}
