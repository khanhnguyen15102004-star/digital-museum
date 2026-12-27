export function DisplayCase() {
  return (
    <mesh>
      <boxGeometry args={[1.5, 1.5, 1.5]} />

      <meshPhysicalMaterial
        color="#c8d9dc"
        transparent
        opacity={0.2}
        roughness={0.1}
        transmission={0.1}
      />
    </mesh>
  );
}