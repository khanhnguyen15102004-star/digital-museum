export function Lighting() {
  return (
    <>
      <ambientLight intensity={0.55} />
      <hemisphereLight args={['#dcefff', '#6f7a4a', 0.9]} />
      <directionalLight
        position={[120, 220, 160]}
        intensity={1.9}
        color="#fff1d6"
        castShadow
        shadow-mapSize-width={4096}
        shadow-mapSize-height={4096}
        shadow-camera-left={-300}
        shadow-camera-right={300}
        shadow-camera-top={300}
        shadow-camera-bottom={-300}
        shadow-camera-far={700}
        shadow-bias={-0.0005}
      />
    </>
  );
}
