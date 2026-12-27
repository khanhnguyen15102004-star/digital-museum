export interface Artifact {
  artifactId: string;
  publicationId?: string;
  publishedAt?: string;

  title: string;
  publicName?: string;
  description?: string;

  artifactType?: string;
  metadata?: Record<string, unknown>;

  locale?: string;
  coverUrl?: string;
}

export interface ArtifactMedia {
  id: string;

  kind: 'IMAGE' | 'VIDEO' | 'AUDIO' | 'PDF' | 'MODEL';

  mimeType?: string;
  title?: string;

  credit?: string;
  license?: string;
  sourceUrl?: string;

  externalUrl?: string;
  caption?: string;
  altText?: string;

  url?: string;
}

export interface ArtifactDetail extends Artifact {
  media?: ArtifactMedia[];
}

export interface ApiEnvelope<T> {
  data: T;

  meta?: {
    correlationId?: string;
  [key: string]: unknown;
  };
}

export interface ChatSource {
  artifactId?: string;
  title?: string;
  snippet?: string;
}

export interface ChatResponse {
  answer: string;
  sources?: ChatSource[];
}