import { Injectable, Logger } from '@nestjs/common';
import { CmsClient } from '../cms/cms.client';
import { EmbeddingService } from '../gemini/embedding.service';
import { QdrantService } from '../qdrant/qdrant.service';
import { normalizeArtifact } from '../ingest/normalize';
import { chunkText } from '../ingest/chunker';
import { contentHash, pointId } from '../ingest/hash';
import { retry } from './retry';

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);
  private running = false;

  constructor(private readonly cms: CmsClient, private readonly embedding: EmbeddingService, private readonly qdrant: QdrantService) {}

  async syncOnce() {
    if (this.running) return;
    this.running = true;
    try {
      // Nếu đọc danh sách lỗi thì dừng ở đây, không xóa nhầm dữ liệu.
      const published = await this.cms.listArtifacts();
      const indexed = await this.qdrant.all();
      const live = new Set(published.map((a) => a.artifactId));
      const gone = indexed.filter((p) => !live.has(p.artifactId));
      await this.qdrant.remove(gone.map((p) => p.id));

      let changed = 0;
      for (const { artifactId } of published) {
        try {
          const detail = await this.cms.getArtifact(artifactId);
          const old = indexed.filter((p) => p.artifactId === artifactId);
          if (!detail) { await this.qdrant.remove(old.map((p) => p.id)); continue; }

          const text = normalizeArtifact(detail);
          const publicationId = String(detail.publicationId ?? '');
          const hash = contentHash(`${publicationId}\n${text}`);
          const title = detail.publicName || detail.title;
          const chunks = chunkText(text);
          const ids = chunks.map((_, i) => pointId(artifactId, hash, i));
          // Không đổi thì bỏ qua, đỡ tốn lượt gọi Gemini.
          if (old.length === ids.length && old.every((p) => ids.includes(p.id))) continue;

          const points = [];
          for (const [ordinal, chunk] of chunks.entries()) {
            const vector = await retry(() => this.embedding.embedDocument(title, chunk), 3, 5000);
            points.push({ id: ids[ordinal], vector, payload: { artifactId, publicationId, title, text: chunk, hash, ordinal } });
          }
          await this.qdrant.upsert(points);
          await this.qdrant.remove(old.map((p) => p.id).filter((id) => !ids.includes(id)));
          changed++;
        } catch (error) {
          this.logger.error(`Failed to sync artifact ${artifactId}: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
      if (changed || gone.length) this.logger.log(`Sync: cập nhật ${changed} hiện vật, xóa ${gone.length} đoạn.`);
    } finally {
      this.running = false;
    }
  }
}
