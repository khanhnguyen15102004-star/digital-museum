import { wallMaterial, floorMaterial, goldMaterial } from '../materials';

interface RoomProps {
  position?: [number, number, number];
  width?: number;
  depth?: number;
  wallHeight?: number;
}

export function Room({
  position = [0, 0, 0],
  width = 300,
  depth = 216,
  wallHeight = 28.5,
}: RoomProps) {
  const halfWidth = width / 2;
  const halfDepth = depth / 2;

  const wallThickness = 1.2;

  return (
    <group position={position}>
      {/* Sàn */}
      <mesh position={[0, -0.6, 0]} receiveShadow>
        <boxGeometry args={[width, 1.2, depth]} />
        <primitive object={floorMaterial} attach="material" />
      </mesh>

      {/* Tường sau */}
      <mesh position={[0, wallHeight / 2, -halfDepth]} receiveShadow>
        <boxGeometry args={[width, wallHeight, wallThickness]} />
        <primitive object={wallMaterial} attach="material" />
      </mesh>

      {/* Tường trái */}
      <mesh position={[-halfWidth, wallHeight / 2, 0]} receiveShadow>
        <boxGeometry args={[wallThickness, wallHeight, depth]} />
        <primitive object={wallMaterial} attach="material" />
      </mesh>

      {/* Tường phải */}
      <mesh position={[halfWidth, wallHeight / 2, 0]} receiveShadow>
        <boxGeometry args={[wallThickness, wallHeight, depth]} />
        <primitive object={wallMaterial} attach="material" />
      </mesh>

      {/* Đã bỏ toàn bộ tường trước có cửa ra vào */}

      {/* Viền sàn */}
      <mesh position={[0, 0.075, -halfDepth + 3]}>
        <boxGeometry args={[width - 6, 0.24, 0.45]} />
        <primitive object={goldMaterial} attach="material" />
      </mesh>

      <mesh position={[0, 0.075, halfDepth - 3]}>
        <boxGeometry args={[width - 6, 0.24, 0.45]} />
        <primitive object={goldMaterial} attach="material" />
      </mesh>

      {[-halfWidth + 3, halfWidth - 3].map((x) => (
        <mesh key={x} position={[x, 0.075, 0]}>
          <boxGeometry args={[0.45, 0.24, depth - 6]} />
          <primitive object={goldMaterial} attach="material" />
        </mesh>
      ))}

      {/* Cột trang trí tường sau - giữ nguyên thiết kế */}
      {[-120, -60, 0, 60, 120].map((x) => (
        <mesh key={x} position={[x, wallHeight / 2, -halfDepth + 0.75]}>
          <boxGeometry args={[0.54, wallHeight - 3, 0.54]} />
          <primitive object={goldMaterial} attach="material" />
        </mesh>
      ))}
    </group>
  );
}