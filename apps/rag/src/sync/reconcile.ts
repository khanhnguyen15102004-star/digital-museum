import { CmsArtifact } from '../cms/cms.types';
export interface IndexedArtifact { artifactId: string; locale: string; publicationId: string; hash: string }
export interface ReconcilePlan { upsert: CmsArtifact[]; removeIds: string[] }
export function reconcilePublished(cms: CmsArtifact[], indexed: IndexedArtifact[]): ReconcilePlan {
  const publishedIds = new Set(cms.map(a => a.artifactId));
  const indexedById = new Map(indexed.map(i => [i.artifactId, i]));
  return {
    upsert: cms.filter(a => !indexedById.has(a.artifactId)),
    removeIds: indexed.filter(i => !publishedIds.has(i.artifactId)).map(i => i.artifactId),
  };
}