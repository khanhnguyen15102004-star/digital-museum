import { CmsArtifactDetail } from '../cms/cms.types';

const LABELS: Record<string, string> = {
  period: 'Thời kỳ', event: 'Sự kiện', location: 'Địa điểm', material: 'Chất liệu', dimensions: 'Kích thước',
  provenance: 'Nguồn gốc', historicalFigure: 'Nhân vật lịch sử', unit: 'Đơn vị', yearFrom: 'Từ năm', yearTo: 'Đến năm',
};

export function normalizeArtifact(artifact: CmsArtifactDetail): string {
  const metadata = Object.entries(artifact.metadata ?? {})
    .filter(([key, value]) => LABELS[key] && value !== null && value !== '')
    .map(([key, value]) => `${LABELS[key]}: ${String(value)}`);
  return [artifact.publicName || artifact.title, artifact.description, ...metadata]
    .filter(Boolean).join('\n').replace(/[ \t]+/g, ' ').trim();
}
