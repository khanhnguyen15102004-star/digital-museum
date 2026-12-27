import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
export function FirstPersonControls() {
  const { camera } = useThree();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((event.target as HTMLElement)?.tagName)) return;
      const step = 0.22;
      if (event.key.toLowerCase() === 'w') camera.position.z -= step;
      if (event.key.toLowerCase() === 's') camera.position.z += step;
      if (event.key.toLowerCase() === 'a') camera.position.x -= step;
      if (event.key.toLowerCase() === 'd') camera.position.x += step;
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [camera]);
  return null;
}
