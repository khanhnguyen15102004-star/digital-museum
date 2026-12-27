export function Pedestal({
  position = [0, 0, 0]
}: {
  position?: [number, number, number];
}) {
  return (
    <mesh position={position}>
      <boxGeometry args={[1.2, 0.8, 1.2]} />

      <meshStandardMaterial
        color="#765532"
        roughness={0.6}
      />
    </mesh>
  );
}