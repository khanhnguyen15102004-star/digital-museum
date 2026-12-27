import type { Artifact } from '../../api/types';
import { roomForArtifact } from '../../config/rooms';

import { Exhibit, AMERICAN_POSITIONS, FRENCH_POSITIONS } from './Exhibit';

// Giãn vị trí ra cho khuôn viên rộng.
const spread = ([x, y, z]: [number, number, number]): [number, number, number] => [x * 1.5, y, z * 1.25];

export function ExhibitSlots({
  artifacts,
  onSelect,
}: {
  artifacts: Artifact[];
  onSelect: (id: string) => void;
}) {
  // Xếp mỗi hiện vật vào đúng khu theo thời kỳ, mỗi khu tối đa 10 ô.
  const zones = [
    { room: 'french', positions: FRENCH_POSITIONS },
    { room: 'american', positions: AMERICAN_POSITIONS },
  ];

  return (
    <>
      {zones.flatMap(({ room, positions }) =>
        artifacts
          .filter((artifact) => roomForArtifact(artifact) === room)
          .slice(0, positions.length)
          .map((artifact, index) => (
            <Exhibit
              key={artifact.artifactId}
              artifact={artifact}
              position={spread(positions[index])}
              onSelect={onSelect}
            />
          ))
      )}
    </>
  );
}
