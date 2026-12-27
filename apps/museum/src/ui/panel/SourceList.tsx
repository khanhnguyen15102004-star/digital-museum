import type {
  ArtifactMedia
} from '../../api/types';

export function SourceList({
  media
}: {
  media: ArtifactMedia[];
}) {
  const sources = media.filter(
    (item) =>
      item.credit ||
      item.license ||
      item.sourceUrl
  );

  if (!sources.length) {
    return null;
  }

  return (
    <div className="mt-5 border-t border-white/10 pt-4">
      <h3 className="gold mb-3 text-sm">
        Nguồn tư liệu và bản quyền
      </h3>

      {sources.map((item) => (
        <div
          key={item.id}
          className="mb-3 text-xs text-stone-400"
        >
          {item.credit && (
            <p>Tác giả: {item.credit}</p>
          )}

          {item.license && (
            <p>Giấy phép: {item.license}</p>
          )}

          {item.sourceUrl && (
            <a
              href={item.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="gold"
            >
              Nguồn tham khảo
            </a>
          )}
        </div>
      ))}
    </div>
  );
}