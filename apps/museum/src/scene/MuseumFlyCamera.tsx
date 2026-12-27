import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Unrestricted fly camera for museum exploration.
 * Render inside <Canvas>. Remove all other camera controllers (OrbitControls,
 * PointerLockControls, custom movement/collision components).
 *
 * Click canvas to capture mouse; Esc releases.
 * WASD = forward/back/strafe; mouse = look; Space/Ctrl = up/down;
 * Shift = fast; Alt = slow; wheel = move forward/back along look direction.
 */
export function MuseumFlyCamera({
  startPosition = [0, 5, 30],
  speed = 24,
  fastMultiplier = 4,
  slowMultiplier = 0.2,
  mouseSensitivity = 0.002,
}: {
  startPosition?: [number, number, number];
  speed?: number;
  fastMultiplier?: number;
  slowMultiplier?: number;
  mouseSensitivity?: number;
}) {
  const { camera, gl } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const velocity = useRef(new THREE.Vector3());
  const wish = useRef(new THREE.Vector3());
  const forward = useRef(new THREE.Vector3());
  const right = useRef(new THREE.Vector3());
  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const wheelDistance = useRef(0);
  const firstSetup = useRef(false);

  useEffect(() => {
    if (!firstSetup.current) {
      camera.position.set(startPosition[0], startPosition[1], startPosition[2]);
      camera.rotation.order = 'YXZ';
      firstSetup.current = true;
    }

    const canvas = gl.domElement;
    canvas.tabIndex = 0;
    canvas.style.outline = 'none';
    canvas.style.cursor = 'grab';

    const onClick = () => {
      if (document.pointerLockElement !== canvas) canvas.requestPointerLock();
    };
    const onMouseMove = (event: MouseEvent) => {
      if (document.pointerLockElement !== canvas) return;
      euler.current.setFromQuaternion(camera.quaternion, 'YXZ');
      euler.current.y -= event.movementX * mouseSensitivity;
      euler.current.x -= event.movementY * mouseSensitivity;
      euler.current.x = THREE.MathUtils.clamp(
        euler.current.x,
        -Math.PI / 2 + 0.001,
        Math.PI / 2 - 0.001,
      );
      camera.quaternion.setFromEuler(euler.current);
    };
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      wheelDistance.current += -event.deltaY * 0.035;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      keys.current[key] = true;
      if ([' ', 'arrowup', 'arrowdown'].includes(key)) event.preventDefault();
    };
    const onKeyUp = (event: KeyboardEvent) => {
      keys.current[event.key.toLowerCase()] = false;
    };
    const onBlur = () => { keys.current = {}; };

    canvas.addEventListener('click', onClick);
    document.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    return () => {
      canvas.removeEventListener('click', onClick);
      document.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [camera, gl, startPosition, mouseSensitivity]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const k = keys.current;
    const multiplier = k.shift ? fastMultiplier : k.alt ? slowMultiplier : 1;
    const currentSpeed = speed * multiplier;
    wish.current.set(0, 0, 0);

    forward.current.set(0, 0, -1).applyQuaternion(camera.quaternion);
    right.current.set(1, 0, 0).applyQuaternion(camera.quaternion);
    if (k.w || k.arrowup) wish.current.add(forward.current);
    if (k.s || k.arrowdown) wish.current.sub(forward.current);
    if (k.d) wish.current.add(right.current);
    if (k.a) wish.current.sub(right.current);
    if (k[' ']) wish.current.y += 1;
    if (k.control) wish.current.y -= 1;

    if (wish.current.lengthSq() > 0) wish.current.normalize().multiplyScalar(currentSpeed);

    // Smooth acceleration and braking, with no collision or boundary checks.
    velocity.current.lerp(wish.current, 1 - Math.exp(-8 * dt));
    camera.position.addScaledVector(velocity.current, dt);

    // Wheel glide along current view direction, independent of scene geometry.
    if (Math.abs(wheelDistance.current) > 0.001) {
      const step = wheelDistance.current * (1 - Math.exp(-12 * dt));
      forward.current.set(0, 0, -1).applyQuaternion(camera.quaternion);
      camera.position.addScaledVector(forward.current, step);
      wheelDistance.current *= Math.exp(-7 * dt);
    } else {
      wheelDistance.current = 0;
    }
  });

  return null;
}
