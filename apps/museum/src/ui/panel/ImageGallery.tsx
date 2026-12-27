import type {
  ArtifactMedia
} from '../../api/types';

export function ImageGallery({
  media
}: {
  media: ArtifactMedia[];
}) {
  const images = media.filter(
    (item) =>
      item.kind === 'IMAGE' &&
      item.url
  );

  if (!images.length) {
    return null;
  }

  return (
    <div className="my-5 grid grid-cols-2 gap-3">
      {images.map((image) => (
        <img
          key={image.id}
          src={image.url}
          alt={
            image.altText ||
            image.title ||
            'Ảnh tư liệu'
          }
          className="w-full rounded-lg object-cover"
        />
      ))}
    </div>
  );
}