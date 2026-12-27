export function Doorway({
  position
}: {
  position: [number, number, number];
}) {
  return (
    <mesh position={position}>
      <boxGeometry args={[2, 3, 0.2]} />

      <meshStandardMaterial
        color="#725333"
      />
    </mesh>
  );
}