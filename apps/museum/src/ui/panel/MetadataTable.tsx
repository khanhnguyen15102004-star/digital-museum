export function MetadataTable({
  metadata
}: {
  metadata?: Record<string, unknown>;
}) {
  if (!metadata) {
    return null;
  }

  const fields = [
    ['period', 'Thời kỳ'],
    ['event', 'Sự kiện'],
    ['location', 'Địa điểm'],
    ['material', 'Chất liệu'],
    ['dimensions', 'Kích thước'],
    ['provenance', 'Xuất xứ'],
    ['historicalFigure', 'Nhân vật'],
    ['yearFrom', 'Năm bắt đầu'],
    ['yearTo', 'Năm kết thúc']
  ];

  return (
    <div className="my-5 grid grid-cols-2 gap-2">
      {fields
        .filter(([key]) => metadata[key])
        .map(([key, label]) => (
          <div
            key={key}
            className="rounded-lg bg-white/5 p-3"
          >
            <div className="text-xs text-stone-500">
              {label}
            </div>

            <div className="mt-1 text-sm text-stone-200">
              {String(metadata[key])}
            </div>
          </div>
        ))}
    </div>
  );
}