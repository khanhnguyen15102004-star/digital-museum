import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

import { ModelExhibit } from '../../scene/exhibits/ModelExhibit';

export function ModelViewer({
  url
}: {
  url: string;
}) {
  return (
    <div className="my-5 h-64 overflow-hidden rounded-xl bg-black/30">
      <Canvas camera={{ position: [0, 1, 4] }}>
        <ambientLight intensity={1.5} />

        <directionalLight
          position={[4, 5, 3]}
          intensity={2}
        />

        <Suspense fallback={null}>
          <group position={[0, -1, 0]}>
            <ModelExhibit url={url} width={2.2} height={2} />
          </group>
        </Suspense>

        <OrbitControls />
      </Canvas>
    </div>
  );
}
