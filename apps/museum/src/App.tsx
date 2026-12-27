import {
  useMemo
} from 'react';

import {
  MuseumCanvas
} from './scene/MuseumCanvas';

import {
  usePublishedArtifacts
} from './hooks/usePublishedArtifacts';

import {
  useMuseumStore
} from './store/useMuseumStore';

import {
  RoomNav
} from './ui/RoomNav';

import {
  Hud
} from './ui/Hud';

import {
  Minimap
} from './ui/Minimap';

import {
  FallbackList
} from './ui/FallbackList';

import {
  ArtifactPanel
} from './ui/panel/ArtifactPanel';

import {
  ErrorBoundary
} from './ui/ErrorBoundary';

import {
  roomForArtifact
} from './config/rooms';

export default function App() {
  const {
    data,
    loading,
    error
  } = usePublishedArtifacts();

  const {
    room,
    setRoom,
    selectedArtifact,
    selectArtifact
  } = useMuseumStore();

  const shownArtifacts = useMemo(() => {
    if (room === 'lobby') {
      return data;
    }

    return data.filter(
      (artifact) =>
        roomForArtifact(artifact) === room
    );
  }, [data, room]);

  return (
    <ErrorBoundary>
      <main className="relative h-screen overflow-hidden bg-[#101315] text-stone-100">

        {/* 3D Museum */}

        <section className="absolute inset-0">
          <MuseumCanvas
            artifacts={shownArtifacts}
            onSelect={selectArtifact}
          />
        </section>

        {/* Header */}

        <header className="absolute left-5 right-5 top-5 z-10 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="panel rounded-xl p-4">
            <div className="gold text-xs tracking-[0.35em]">
              DIGITAL HERITAGE
            </div>

            <h1 className="mt-1 text-xl font-semibold md:text-2xl">
              Bảo tàng số Việt Nam
            </h1>
          </div>

          <div className="panel rounded-xl p-3">
            <RoomNav
              active={room}
              onChange={setRoom}
            />
          </div>
        </header>

        {/* HUD */}

        <div className="absolute bottom-5 left-5 z-10 space-y-3">
          <Hud />

          <Minimap />
        </div>

        {/* Loading */}

        {loading && (
          <div className="panel absolute bottom-5 right-5 z-10 rounded-xl p-4">
            Đang tải hiện vật từ CMS...
          </div>
        )}

        {/* CMS Error */}

        {error && (
          <div className="panel absolute bottom-5 right-5 z-10 max-w-sm rounded-xl p-4 text-red-300">
            Không tải được dữ liệu CMS.

            <p className="mt-2 text-xs">
              {error}
            </p>

            <p className="mt-2 text-xs text-stone-400">
              Kiểm tra CMS backend và Vite proxy.
            </p>
          </div>
        )}

        {/* Empty state */}

        {!loading &&
          !error &&
          shownArtifacts.length === 0 && (
            <div className="panel absolute bottom-5 right-5 z-10 max-h-[60vh] w-80 overflow-y-auto rounded-xl p-4">
              <h2 className="gold">
                Chưa có hiện vật
              </h2>

              <p className="my-3 text-xs text-stone-400">
                Phòng này chưa có hiện vật được xuất bản.
              </p>

              <FallbackList
                items={data}
                onSelect={selectArtifact}
              />
            </div>
          )}

        {/* Artifact detail */}

        {selectedArtifact && (
          <ArtifactPanel
            id={selectedArtifact}
            onClose={() =>
              selectArtifact(null)
            }
          />
        )}
      </main>
    </ErrorBoundary>
  );
}