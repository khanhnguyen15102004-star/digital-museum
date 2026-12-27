import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QdrantClient } from '@qdrant/js-client-rest';

export interface ArtifactPointPayload {
  artifactId: string; publicationId: string; title: string;
  text: string; hash: string; ordinal: number;
}

@Injectable()
export class QdrantService implements OnModuleInit {
  private readonly client: QdrantClient;
  private readonly collection: string;
  private readonly dimension: number;

  constructor(private readonly config: ConfigService) {
    this.client = new QdrantClient({ url: this.config.get<string>('QDRANT_URL')!, apiKey: this.config.get<string>('QDRANT_API_KEY') || undefined });
    this.collection = this.config.get<string>('QDRANT_COLLECTION', 'museum_artifacts');
    this.dimension = Number(this.config.get('EMBEDDING_DIM', 768));
  }

  async onModuleInit() {
    // Qdrant có thể khởi động chậm hơn dịch vụ này.
    for (let attempt = 1; ; attempt++) {
      try {
        const { collections } = await this.client.getCollections();
        if (!collections.some((c) => c.name === this.collection)) {
          await this.client.createCollection(this.collection, { vectors: { size: this.dimension, distance: 'Cosine' } });
        }
        return;
      } catch (error) {
        if (attempt >= 30) throw error;
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
  }

  async upsert(points: Array<{ id: string; vector: number[]; payload: ArtifactPointPayload }>) {
    await this.client.upsert(this.collection, { wait: true, points: points.map((p) => ({ ...p, payload: { ...p.payload } })) });
  }

  async all() {
    const points: Array<{ id: string; artifactId: string; hash: string }> = [];
    let offset: string | number | undefined;
    do {
      const page = await this.client.scroll(this.collection, { limit: 256, offset, with_payload: ['artifactId', 'hash'], with_vector: false });
      for (const p of page.points) points.push({ id: String(p.id), artifactId: String(p.payload?.artifactId), hash: String(p.payload?.hash) });
      offset = (page.next_page_offset ?? undefined) as string | number | undefined;
    } while (offset !== undefined);
    return points;
  }

  async remove(ids: string[]) {
    if (ids.length) await this.client.delete(this.collection, { wait: true, points: ids });
  }

  async search(vector: number[], limit: number, options: { artifactId?: string; minScore?: number }) {
    const { points } = await this.client.query(this.collection, {
      query: vector, limit, with_payload: true, score_threshold: options.minScore,
      filter: options.artifactId ? { must: [{ key: 'artifactId', match: { value: options.artifactId } }] } : undefined,
    });
    return points;
  }
}
