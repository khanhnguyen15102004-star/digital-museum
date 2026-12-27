
import { Component, Suspense, type ReactNode } from 'react';
import { Edges, Text as DreiText } from '@react-three/drei';
import type { Artifact } from '../../api/types';

import { Placeholder } from './Placeholder';
import { ImageExhibit } from './ImageExhibit';
import { ModelExhibit } from './ModelExhibit';
import { useArtifactDetail } from '../../hooks/useArtifactDetail';

// Mô hình lỗi thì hiện lại tranh, không làm sập cả phòng.
class ModelBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

// ======================================================
// KHU PHÁP - 10 HIỆN VẬT - 3 MẶT TƯỜNG (3-4-3)
// ======================================================

// Tường phía sau: 3 hiện vật
// Tường trái: 4 hiện vật
// Tường phía trước: 3 hiện vật

export const FRENCH_POSITIONS: [number, number, number][] = [
  [-100, 0, -75],
  [-70, 0, -75],
  [-40, 0, -75],

  [-125, 0, -45],
  [-125, 0, -15],
  [-125, 0, 15],
  [-125, 0, 45],

  [-100, 0, 75],
  [-70, 0, 75],
  [-40, 0, 75],
];

// ======================================================
// KHU MỸ - 10 HIỆN VẬT - 3 MẶT TƯỜNG (3-4-3)
// ======================================================

// Tường phía sau: 3 hiện vật
// Tường phải: 4 hiện vật
// Tường phía trước: 3 hiện vật

export const AMERICAN_POSITIONS: [number, number, number][] = [
  [40, 0, -75],
  [70, 0, -75],
  [100, 0, -75],

  [125, 0, -45],
  [125, 0, -15],
  [125, 0, 15],
  [125, 0, 45],

  [40, 0, 75],
  [70, 0, 75],
  [100, 0, 75],
];

// ======================================================
// EXHIBIT
// ======================================================

export function Exhibit({
  artifact,
  position,
  onSelect,
}: {
  artifact: Artifact;
  position: [number, number, number];
  onSelect: (id: string) => void;
}) {
  // Danh sách không kèm tệp 3D nên phải đọc chi tiết từng hiện vật.
  const { data } = useArtifactDetail(artifact.artifactId);
  const modelUrl = data?.media?.find((item) => item.kind === 'MODEL')?.url;

  // Pháo cao xạ và xe đạp thồ dùng lồng lớn hơn.
  const big = /pháo|đạp thồ/i.test(artifact.title.normalize('NFC'));
  const size = big ? 15 : 9;
  const caseWidth = size + 1;
  const caseHeight = size + 2;
  const plinth = caseWidth + 0.6;
  const PLINTH_HEIGHT = 5;

  const picture = (
    <Suspense fallback={null}>
      {artifact.coverUrl ? (
        <ImageExhibit url={artifact.coverUrl} />
      ) : (
        <Placeholder />
      )}
    </Suspense>
  );

  return (
    <group
      position={position}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(artifact.artifactId);
      }}
    >
      {/* Bục cao */}
      <mesh position={[0, PLINTH_HEIGHT / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[plinth, PLINTH_HEIGHT, plinth]} />
        <meshStandardMaterial color="#403629" roughness={0.42} />
      </mesh>

      <mesh position={[0, PLINTH_HEIGHT, 0]}>
        <boxGeometry args={[plinth + 0.3, 0.25, plinth + 0.3]} />
        <meshStandardMaterial color="#b89a62" metalness={0.55} roughness={0.32} />
      </mesh>

      {modelUrl ? (
        <group>
          <group position={[0, PLINTH_HEIGHT + 0.2, 0]}>
            <ModelBoundary key={modelUrl} fallback={null}>
              <Suspense fallback={null}>
                <ModelExhibit url={modelUrl} width={size} height={size} />
              </Suspense>
            </ModelBoundary>
          </group>

          {/* Lồng kính */}
          <mesh position={[0, PLINTH_HEIGHT + 0.15 + caseHeight / 2, 0]}>
            <boxGeometry args={[caseWidth, caseHeight, caseWidth]} />
            <meshStandardMaterial
              color="#cfe8ff"
              transparent
              opacity={0.1}
              roughness={0.05}
              depthWrite={false}
            />
            <Edges color="#d8b777" />
          </mesh>
        </group>
      ) : (
        <group position={[0, PLINTH_HEIGHT + 0.4, 0]}>
          {picture}
        </group>
      )}

      {/* Tên hiện vật */}
      <DreiText
        position={[0, 2.6, plinth / 2 + 0.15]}
        fontSize={1.05}
        maxWidth={plinth - 1}
        color="#f1d99c"
        anchorX="center"
        anchorY="middle"
        textAlign="center"
      >
        {artifact.publicName || artifact.title}
      </DreiText>
    </group>
  );
}
