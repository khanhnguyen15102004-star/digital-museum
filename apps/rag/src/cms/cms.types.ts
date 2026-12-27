export type CmsEnvelope<T> = { data: T; meta?: { correlationId?: string } };
export interface CmsArtifact {
  artifactId: string;
  title: string;
  publicName?: string | null;
  description?: string | null;
  artifactType?: string | null;
  metadata?: Record<string, unknown> | null;
  locale?: string | null;
  coverUrl?: string | null;
  publicationId?: string | null;
}
export interface CmsMedia {
  id: string; kind: 'IMAGE' | 'VIDEO' | 'AUDIO' | 'PDF' | 'MODEL';
  mimeType?: string | null; title?: string | null; credit?: string | null;
  license?: string | null; sourceUrl?: string | null; externalUrl?: string | null;
  caption?: string | null; altText?: string | null; url?: string | null;
}
export interface CmsArtifactDetail extends CmsArtifact { media?: CmsMedia[] }
export interface CmsListMeta { correlationId?: string; [key: string]: unknown }