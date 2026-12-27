export interface MuseumRoom {
  id: string;
  name: string;
  description: string;
}

export const rooms: MuseumRoom[] = [
  {
    id: 'lobby',
    name: 'Sảnh chính',
    description: 'Không gian giới thiệu bảo tàng'
  },

  {
    id: 'french',
    name: 'Kháng chiến chống Pháp',
    description: 'Giai đoạn 1945–1954'
  },

  {
    id: 'american',
    name: 'Kháng chiến chống Mỹ',
    description: 'Giai đoạn 1955–1975'
  },

  {
    id: 'archive',
    name: 'Khu tư liệu',
    description: 'Tư liệu lịch sử và hiện vật khác'
  },

  {
    id: 'battlefield',
    name: 'Không gian chiến trường',
    description: 'Không gian tái hiện lịch sử'
  }
];

export function roomForArtifact(
  artifact: {
    metadata?: Record<string, unknown>;
  }
): string {
  const metadata = artifact.metadata || {};

  const period = String(
    metadata.period || ''
  ).toLowerCase();

  const event = String(
    metadata.event || ''
  ).toLowerCase();

  const text = `${period} ${event}`;

  if (
    text.includes('1945') ||
    text.includes('1954') ||
    text.includes('pháp')
  ) {
    return 'french';
  }

  if (
    text.includes('1955') ||
    text.includes('1975') ||
    text.includes('mỹ') ||
    text.includes('my')
  ) {
    return 'american';
  }

  return 'archive';
}