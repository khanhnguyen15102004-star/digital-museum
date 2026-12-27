import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';

const SPEED = 70; // tốc độ đi
const LOOK = 0.004; // độ nhạy chuột
const WHEEL = 0.12; // tốc độ lăn chuột

const forward = new Vector3();
const right = new Vector3();

// Camera bay tự do: kéo chuột trái để nhìn, chuột phải để trượt, WASD/QE để đi.
export function MuseumCamera() {
  const { camera, gl } = useThree();
  const keys = useRef(new Set<string>());

  useEffect(() => {
    const element = gl.domElement;
    camera.rotation.order = 'YXZ';
    camera.position.set(0, 78, 196);
    camera.lookAt(0, 18, 0);

    let button = -1;
    const down = (e: PointerEvent) => {
      button = e.button;
    };
    const up = () => {
      button = -1;
    };
    const move = (e: PointerEvent) => {
      if (button < 0) return;
      if (e.buttons === 0) return up();

      if (button === 0) {
        camera.rotation.y -= e.movementX * LOOK;
        camera.rotation.x = Math.max(-1.55, Math.min(1.55, camera.rotation.x - e.movementY * LOOK));
      } else {
        camera.translateX(-e.movementX * 0.3);
        camera.translateY(e.movementY * 0.3);
      }
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.translateZ(e.deltaY * WHEEL);
    };
    const press = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('input, textarea')) return;
      if (e.code === 'Space') e.preventDefault();
      keys.current.add(e.code);
    };
    const release = (e: KeyboardEvent) => keys.current.delete(e.code);
    const reset = () => {
      keys.current.clear();
      up();
    };
    const menu = (e: Event) => e.preventDefault();

    element.addEventListener('pointerdown', down);
    element.addEventListener('wheel', wheel, { passive: false });
    element.addEventListener('contextmenu', menu);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('keydown', press);
    window.addEventListener('keyup', release);
    window.addEventListener('blur', reset);

    return () => {
      element.removeEventListener('pointerdown', down);
      element.removeEventListener('wheel', wheel);
      element.removeEventListener('contextmenu', menu);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('keydown', press);
      window.removeEventListener('keyup', release);
      window.removeEventListener('blur', reset);
    };
  }, [camera, gl]);

  useFrame((_, delta) => {
    const k = keys.current;
    if (!k.size) return;

    const has = (...codes: string[]) => (codes.some((code) => k.has(code)) ? 1 : 0);
    const step = SPEED * Math.min(delta, 0.1) * (has('ShiftLeft', 'ShiftRight') ? 3 : 1);

    camera.getWorldDirection(forward);
    right.crossVectors(forward, camera.up).normalize();

    camera.position.addScaledVector(forward, step * (has('KeyW', 'ArrowUp') - has('KeyS', 'ArrowDown')));
    camera.position.addScaledVector(right, step * (has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft')));
    camera.position.y += step * (has('KeyE', 'Space') - has('KeyQ', 'KeyC'));
  });

  return null;
}
