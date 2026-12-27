export interface TourStop {
  room: string;
  label: string;
  description: string;
}

export const tourStops: TourStop[] = [
  {
    room: 'lobby',
    label: 'Sảnh chính',
    description: 'Giới thiệu bảo tàng'
  },
  {
    room: 'french',
    label: 'Kháng chiến chống Pháp',
    description: 'Tìm hiểu giai đoạn 1945–1954'
  },
  {
    room: 'american',
    label: 'Kháng chiến chống Mỹ',
    description: 'Tìm hiểu giai đoạn 1955–1975'
  },
  {
    room: 'archive',
    label: 'Khu tư liệu',
    description: 'Khám phá các tư liệu lịch sử'
  }
];