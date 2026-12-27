import { createHash } from 'crypto';
export function contentHash(text: string): string {
  return createHash('sha256').update(text).digest('hex');
}
// ID cố định theo nội dung, dạng UUID mà Qdrant chấp nhận.
export function pointId(artifactId: string, hash: string, ordinal: number): string {
  const h = contentHash(`${artifactId}|${hash}|${ordinal}`);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
}
