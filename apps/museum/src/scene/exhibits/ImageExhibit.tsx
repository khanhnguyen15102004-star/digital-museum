import { useTexture } from '@react-three/drei';

// Ảnh co vừa khung maxWidth x maxHeight, mép dưới nằm tại y = 0.
export function ImageExhibit({
  url,
  maxWidth = 15,
  maxHeight = 12,
}: {
  url: string;
  maxWidth?: number;
  maxHeight?: number;
}) {
  const texture = useTexture(url);
  const image = texture.image as { width?: number; height?: number } | undefined;

  const aspect = image?.width && image?.height ? image.width / image.height : 1;
  const width = Math.min(maxWidth, maxHeight * aspect);
  const height = width / aspect;

  return (
    <group position={[0, height / 2, 0]}>
      {/* Viền mỏng ôm sát ảnh */}
      <mesh position={[0, 0, -0.2]} castShadow>
        <boxGeometry args={[width + 0.5, height + 0.5, 0.35]} />
        <meshStandardMaterial color="#29241c" roughness={0.5} />
      </mesh>

      <mesh>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}
