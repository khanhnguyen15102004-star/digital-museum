import {
  useArtifactDetail
} from '../../hooks/useArtifactDetail';

import {
  MetadataTable
} from './MetadataTable';

import {
  ImageGallery
} from './ImageGallery';

import {
  MediaPlayers
} from './MediaPlayers';

import {
  ModelViewer
} from './ModelViewer';

import {
  SourceList
} from './SourceList';

import {
  ChatBox
} from '../../chat/ChatBox';

export function ArtifactPanel({
  id,
  onClose
}: {
  id: string;
  onClose: () => void;
}) {
  const {
    data,
    loading,
    error
  } = useArtifactDetail(id);

  return (
    <aside className="panel absolute right-4 top-4 bottom-4 z-20 w-[min(460px,94vw)] overflow-y-auto rounded-2xl p-5">
      <button
        onClick={onClose}
        className="float-right text-stone-400 hover:text-white"
      >
        Đóng ✕
      </button>

      {loading && (
        <p className="mt-10">
          Đang tải thông tin hiện vật…
        </p>
      )}

      {error && (
        <p className="mt-10 text-red-300">
          {error}
        </p>
      )}

      {data && (
        <>
          <h2 className="gold mt-8 text-2xl font-semibold">
            {data.title}
          </h2>

          {data.description && (
            <p className="my-4 leading-7 text-stone-300">
              {data.description}
            </p>
          )}

          <MetadataTable
            metadata={data.metadata}
          />

          <ImageGallery
            media={data.media || []}
          />

          {data.media
            ?.filter((item) => item.kind === 'MODEL' && item.url)
            .map((item) => (
              <ModelViewer
                key={item.id}
                url={item.url!}
              />
            ))}

          <MediaPlayers
            media={data.media || []}
          />

          <SourceList
            media={data.media || []}
          />

          <ChatBox artifactId={id} />
        </>
      )}
    </aside>
  );
}