// Đại sảnh: sàn, tường hoa văn, hồ sen, chậu cây. Chỉ là trang trí.

import { useMemo } from 'react';

import { createDrumTexture } from './drumTexture';

type Vec3 = [number, number, number];

// ==================== HỒ SEN ====================

const PETALS = [0, 1, 2, 3, 4, 5, 6, 7];

function Lotus({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      {[
        { tilt: 1.05, color: '#e8739c' },
        { tilt: 0.55, color: '#f6a9c2' },
      ].map(({ tilt, color }, ring) =>
        PETALS.map((i) => (
          <group key={`${ring}-${i}`} rotation={[0, ((i + ring / 2) * Math.PI) / 4, 0]}>
            <group rotation={[0, 0, -tilt]}>
              <mesh position={[0, 1.3 - ring * 0.2, 0]} scale={[0.22, 1.4 - ring * 0.3, 0.6]}>
                <sphereGeometry args={[1, 10, 8]} />
                <meshStandardMaterial color={color} roughness={0.55} />
              </mesh>
            </group>
          </group>
        ))
      )}
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.55, 0.35, 0.7, 12]} />
        <meshStandardMaterial color="#e8c840" />
      </mesh>
    </group>
  );
}

function Pond({ position, rx, rz }: { position: Vec3; rx: number; rz: number }) {
  // Rải lá và hoa theo góc vàng để không bị thẳng hàng.
  const spots = Array.from({ length: 26 }, (_, i) => {
    const angle = i * 2.39996;
    const r = Math.sqrt((i + 0.5) / 26) * 0.86;
    return { x: Math.cos(angle) * r * rx, z: Math.sin(angle) * r * rz, i };
  });

  return (
    <group position={position}>
      {/* Bờ đá */}
      <mesh position={[0, 0.5, 0]} scale={[rx + 2.5, 1, rz + 2.5]} receiveShadow>
        <cylinderGeometry args={[1, 1, 1, 64]} />
        <meshStandardMaterial color="#cfc6b4" roughness={0.9} />
      </mesh>
      {/* Mặt nước */}
      <mesh position={[0, 1.05, 0]} scale={[rx, 0.1, rz]}>
        <cylinderGeometry args={[1, 1, 1, 64]} />
        <meshStandardMaterial color="#2f7d86" roughness={0.15} metalness={0.2} />
      </mesh>
      {spots.map(({ x, z, i }) => (
        <group key={i} position={[x, 1.2, z]}>
          <mesh rotation={[-Math.PI / 2, 0, i]} receiveShadow>
            <circleGeometry args={[2.2 + (i % 3) * 0.7, 20, 0.35, Math.PI * 2 - 0.35]} />
            <meshStandardMaterial color={i % 2 ? '#3f8a45' : '#57a352'} side={2} />
          </mesh>
          {i % 3 === 0 && <Lotus position={[0.6, 0.2, 0.4]} scale={1.1 + (i % 2) * 0.35} />}
        </group>
      ))}
    </group>
  );
}

// ==================== CÂY ====================

const LEAVES = ['#2f6b35', '#3d8040', '#4d9147'];

function Tree({ position, scale = 1, shade = 0 }: { position: Vec3; scale?: number; shade?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 7, 0]} castShadow>
        <cylinderGeometry args={[1, 1.7, 14, 8]} />
        <meshStandardMaterial color="#6b4a2e" roughness={0.9} />
      </mesh>
      {(
        [
          [0, 18, 0, 8],
          [5, 15, 2, 5.5],
          [-5, 15.5, -1, 6],
          [1, 23, -1, 5.5],
        ] as const
      ).map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <icosahedronGeometry args={[r, 1]} />
          <meshStandardMaterial color={LEAVES[(shade + i) % 3]} roughness={0.85} flatShading />
        </mesh>
      ))}
    </group>
  );
}

const TREES: Vec3[] = [
  ...[-85, -35, 15, 65, 120, 170].flatMap((z): Vec3[] => [
    [-214, 0, z],
    [214, 0, z],
  ]),
  [-165, 0, -108],
  [165, 0, -108],
  [-80, 0, 180],
  [80, 0, 180],
];

function PottedTree({ position, shade }: { position: Vec3; shade: number }) {
  return (
    <group position={position}>
      <mesh position={[0, 4, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[7, 5, 8, 24]} />
        <meshStandardMaterial color="#8a4b32" roughness={0.6} />
      </mesh>
      <Tree position={[0, 4, 0]} shade={shade} scale={1 + (shade % 3) * 0.12} />
    </group>
  );
}

// ==================== TƯỜNG VÀ TRẦN ====================

const HALF_W = 232;
const BACK = -126;
const FRONT = 204;
const HALL_HEIGHT = 100;
// Mặt phẳng chỉ hiện phía quay vào trong phòng.
function Wall({
  width,
  position,
  rotationY,
  drum,
  skipMiddle = 0,
}: {
  width: number;
  position: Vec3;
  rotationY: number;
  drum: ReturnType<typeof createDrumTexture>;
  skipMiddle?: number;
}) {
  const columns = Math.floor(width / 70);
  const bay = (width - 8) / columns;
  const drums = Array.from({ length: columns }, (_, i) => -width / 2 + 4 + bay * (i + 0.5)).filter(
    (x) => Math.abs(x) >= skipMiddle
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, HALL_HEIGHT / 2, 0]} receiveShadow>
        <planeGeometry args={[width, HALL_HEIGHT]} />
        <meshStandardMaterial color="#e6dcc6" roughness={0.9} />
      </mesh>
      {/* Hoa văn trống đồng giữa các cột */}
      {drums.map((x) => (
        <mesh key={x} position={[x, 57, 0.5]}>
          <circleGeometry args={[27, 64]} />
          <meshStandardMaterial map={drum} roughness={0.55} />
        </mesh>
      ))}
      {/* Ốp chân tường và chỉ trên */}
      {[
        [9, 18, '#5a3a26'],
        [18.6, 1.4, '#c9a45c'],
        [HALL_HEIGHT - 4, 8, '#5a3a26'],
      ].map(([y, h, color]) => (
        <mesh key={y} position={[0, y as number, 0.3]}>
          <planeGeometry args={[width, h as number]} />
          <meshStandardMaterial color={color as string} roughness={0.6} />
        </mesh>
      ))}
      {Array.from({ length: columns + 1 }, (_, i) => -width / 2 + 4 + (i * (width - 8)) / columns).map((x) => (
        <mesh key={x} position={[x, HALL_HEIGHT / 2, 1]}>
          <boxGeometry args={[6, HALL_HEIGHT, 2]} />
          <meshStandardMaterial color="#cdbd9a" roughness={0.75} />
        </mesh>
      ))}
    </group>
  );
}

function Hall() {
  const depth = FRONT - BACK;
  const middle = (FRONT + BACK) / 2;
  const drum = useMemo(createDrumTexture, []);

  return (
    <group>
      <Wall drum={drum} skipMiddle={130} width={HALF_W * 2} position={[0, 0, BACK]} rotationY={0} />
      <Wall drum={drum} skipMiddle={60} width={HALF_W * 2} position={[0, 0, FRONT]} rotationY={Math.PI} />
      <Wall drum={drum} width={depth} position={[-HALF_W, 0, middle]} rotationY={Math.PI / 2} />
      <Wall drum={drum} width={depth} position={[HALF_W, 0, middle]} rotationY={-Math.PI / 2} />

      {/* Cửa chính (đóng) */}
      {[-17, 17].map((x) => (
        <group key={x} position={[x, 25, FRONT - 1.5]} rotation={[0, Math.PI, 0]}>
          <mesh>
            <planeGeometry args={[33, 50]} />
            <meshStandardMaterial color="#6e2a1e" roughness={0.5} />
          </mesh>
          <mesh position={[x < 0 ? -12 : 12, 0, 0.5]}>
            <sphereGeometry args={[1.3, 16, 16]} />
            <meshStandardMaterial color="#d8b777" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Mảng tường đỏ treo cờ */}
      <mesh position={[0, 54, BACK + 2.5]}>
        <planeGeometry args={[200, 74]} />
        <meshStandardMaterial color="#8e2f24" roughness={0.8} />
      </mesh>

    </group>
  );
}

// ==================== ĐẠI SẢNH ====================

export function Garden() {
  const depth = FRONT - BACK;
  const middle = (FRONT + BACK) / 2;

  return (
    <group>
      {/* Sàn đá */}
      <mesh position={[0, -0.8, middle]} receiveShadow>
        <boxGeometry args={[HALF_W * 2, 1.5, depth]} />
        <meshStandardMaterial color="#b9a98c" roughness={0.55} />
      </mesh>

      {/* Thảm đỏ */}
      <mesh position={[0, -0.02, middle]} receiveShadow>
        <boxGeometry args={[110, 0.1, depth]} />
        <meshStandardMaterial color="#8d3b30" roughness={0.95} />
      </mesh>

      <Hall />

      <Pond position={[0, 0, 78]} rx={44} rz={30} />
      <Pond position={[-118, 0, 8]} rx={26} rz={32} />
      <Pond position={[118, 0, 8]} rx={26} rz={32} />

      {TREES.map((position, i) => (
        <PottedTree key={i} position={position} shade={i} />
      ))}
    </group>
  );
}
