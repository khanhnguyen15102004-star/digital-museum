export function Placeholder() {
  return (
    <mesh position={[0, 0.4, 0]}>
      <boxGeometry args={[0.6, 0.8, 0.6]} />

      <meshStandardMaterial
        color="#b99a69"
        roughness={0.4}
        metalness={0.3}
      />
    </mesh>
  );
}