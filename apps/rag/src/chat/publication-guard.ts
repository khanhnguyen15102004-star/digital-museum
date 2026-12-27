import { Injectable } from '@nestjs/common';
import { CmsClient } from '../cms/cms.client';

@Injectable()
export class PublicationGuard {
  constructor(private readonly cms: CmsClient) {}

  // Kiểm tra lại với CMS: đã gỡ hoặc đã có bản mới thì không dùng đoạn cũ.
  async filterPublished<T extends { artifactId: string; publicationId?: string }>(items: T[]): Promise<T[]> {
    const current = await this.cms.listArtifacts();
    const published = new Map(current.map((item) => [item.artifactId, item.publicationId]));
    return items.filter((item) => {
      if (!published.has(item.artifactId)) return false;
      const publication = published.get(item.artifactId);
      return !publication || item.publicationId === publication;
    });
  }
}
