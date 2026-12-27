import type {
  ArtifactMedia
} from '../../api/types';

export function MediaPlayers({
  media
}: {
  media: ArtifactMedia[];
}) {
  return (
    <div className="my-5 space-y-4">
      {media.map((item) => {
        if (
          item.kind === 'VIDEO' &&
          item.url
        ) {
          return (
            <video
              key={item.id}
              controls
              src={item.url}
              className="w-full rounded-lg"
            />
          );
        }

        if (
          item.kind === 'AUDIO' &&
          item.url
        ) {
          return (
            <audio
              key={item.id}
              controls
              src={item.url}
              className="w-full"
            />
          );
        }

        if (
          item.kind === 'PDF' &&
          item.url
        ) {
          return (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="gold block"
            >
              📄 {item.title || 'Mở PDF'}
            </a>
          );
        }

        if (item.externalUrl) {
          return (
            <a
              key={item.id}
              href={item.externalUrl}
              target="_blank"
              rel="noreferrer"
              className="gold block"
            >
              ▶ {item.title || 'Xem nội dung bên ngoài'}
            </a>
          );
        }

        return null;
      })}
    </div>
  );
}