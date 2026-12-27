
import { Canvas } from '@react-three/fiber';
import {
  Text as DreiText,
  useTexture,
} from '@react-three/drei';
import type { Artifact } from '../api/types';

import { Garden } from './Garden';
import { MuseumCamera } from './MuseumCamera';
import { StatueModel } from './exhibits/StatueModel';
import { ExhibitSlots } from './exhibits/ExhibitSlots';
import { Lighting } from './Lighting';

// ==================== FLAGS ====================

function FlagWall() {
  const [partyFlag, nationalFlag] = useTexture([
    '/images/co-dang.jpg',
    '/images/co-to-quoc.svg.webp',
  ]);

  return (
    <group position={[0, 46, -122]} scale={2}>
      <mesh position={[-21, 0, 0]}>
        <planeGeometry args={[30, 17.5]} />
        <meshBasicMaterial
          map={partyFlag}
          toneMapped={false}
          side={2}
        />
      </mesh>

      <mesh position={[21, 0, 0]}>
        <planeGeometry args={[30, 17.5]} />
        <meshBasicMaterial
          map={nationalFlag}
          toneMapped={false}
          side={2}
        />
      </mesh>
    </group>
  );
}

// ==================== STATUES ====================

function MainStatue({
  position,
  color,
  file,
  scale = 1,
}: {
  position: [number, number, number];
  color: string;
  file: string;
  scale?: number;
}) {
  return (
    <group position={position} scale={scale * 3}>
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.6, 1.2, 3.6]} />
        <meshStandardMaterial
          color="#554638"
          roughness={0.45}
        />
      </mesh>

      <mesh position={[0, 1.25, 0]}>
        <boxGeometry args={[3.3, 0.12, 3.3]} />
        <meshStandardMaterial
          color="#c5a56b"
          metalness={0.5}
        />
      </mesh>

      <StatueModel
        url={`/models/${file}`}
        fallback={
          <group>
            <mesh position={[0, 2.8, 0]} castShadow>
              <cylinderGeometry args={[0.8, 1.1, 2.8, 24]} />
              <meshStandardMaterial
                color={color}
                roughness={0.65}
              />
            </mesh>

            <mesh position={[0, 4.4, 0]} castShadow>
              <sphereGeometry args={[0.7, 32, 32]} />
              <meshStandardMaterial
                color={color}
                roughness={0.65}
              />
            </mesh>
          </group>
        }
      />
    </group>
  );
}

// ==================== CENTRAL MONUMENT ====================

function CentralMonument() {
  return (
    <group position={[0, 0, -3]}>
      <MainStatue
        position={[0, 0, 0]}
        color="#bca989"
        file="bac-ho.glb"
        scale={1.5}
      />

      <DreiText
        position={[0, 4.05, 12.6]}
        fontSize={1.35}
        color="#f1d99c"
        anchorX="center"
        outlineWidth={0.14}
        outlineColor="#3a1f0c"
      >
        CHỦ TỊCH HỒ CHÍ MINH
      </DreiText>
    </group>
  );
}

// ==================== ZONE MONUMENTS ====================

function ZoneMonuments() {
  return (
    <>
      <MainStatue
        position={[-72, 0, 0]}
        color="#94836b"
        file="vo-nguyen-giap.glb"
        scale={1.15}
      />

      <DreiText
        position={[-72, 3.2, 7.5]}
        fontSize={1.05}
        color="#d8b777"
        anchorX="center"
        outlineWidth={0.14}
        outlineColor="#3a1f0c"
      >
        ĐẠI TƯỚNG VÕ NGUYÊN GIÁP
      </DreiText>

      <MainStatue
        position={[72, 0, 0]}
        color="#536044"
        file="le-duan.glb"
        scale={1.15}
      />

      <DreiText
        position={[72, 3.2, 7.5]}
        fontSize={1.05}
        color="#d8b777"
        anchorX="center"
        outlineWidth={0.14}
        outlineColor="#3a1f0c"
      >
        TỔNG BÍ THƯ LÊ DUẨN
      </DreiText>
    </>
  );
}

// ==================== MUSEUM CANVAS ====================

export function MuseumCanvas({
  artifacts,
  onSelect,
}: {
  artifacts: Artifact[];
  onSelect: (id: string) => void;
}) {
  return (
    <Canvas
      shadows
      camera={{
        position: [0, 78, 196],
        fov: 65,
        near: 0.1,
        far: 3000,
      }}
    >
      <color attach="background" args={['#2a211a']} />

      <Lighting />

      <Garden />

      <FlagWall />

      <CentralMonument />
      <ZoneMonuments />

      <DreiText
        position={[0, 77, -122]}
        fontSize={6}
        color="#ffe7a8"
        anchorX="center"
        outlineWidth={0.14}
        outlineColor="#3a1f0c"
      >
        BẢO TÀNG SỐ VIỆT NAM
      </DreiText>

      <ExhibitSlots
        artifacts={artifacts}
        onSelect={onSelect}
      />

      
<MuseumCamera />

    </Canvas>
  );
}
