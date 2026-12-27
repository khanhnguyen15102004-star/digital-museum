import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Free camera controller for React Three Fiber.
 * Add <FreeCameraController /> inside Canvas and disable/remove old OrbitControls.
 * Click the canvas to capture mouse; Escape releases it.
 *
 * Controls:
 * WASD = move, mouse = look, wheel = smooth forward/back zoom,
 * Space = rise, Ctrl = descend, Shift = faster, Alt = slower.
 */
export function FreeCameraController({
  startPosition = [0, 3, 18],
  baseSpeed = 22,
  acceleration = 7,
  wheelSpeed = 1.8,
}: {
  startPosition?: [number, number, number];
  baseSpeed?: number;
  acceleration?: number;
  wheelSpeed?: number;
}) {
  const { camera, gl } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const velocity = useRef(new THREE.Vector3());
  const targetVelocity = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());
  const right = useRef(new THREE.Vector3());
  const wheelMotion = useRef(0);
  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current) {
      camera.position.set(...startPosition);
      camera.rotation.order = 'YXZ';
      initialized.current = true;
    }

    const canvas = gl.domElement;
    canvas.tabIndex = 0;
    canvas.style.cursor = 'grab';

    const click = () => {
      if (document.pointerLockElement !== canvas) canvas.requestPointerLock();
    };
    const mouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== canvas) return;
      euler.current.setFromQuaternion(camera.quaternion, 'YXZ');
      euler.current.y -= e.movementX * 0.0022;
      euler.current.x -= e.movementY * 0.0022;
      euler.current.x = THREE.MathUtils.clamp(euler.current.x, -Math.PI / 2 + 0.01, Math.PI / 2 - 0.01);
      camera.quaternion.setFromEuler(euler.current);
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      wheelMotion.current += -e.deltaY * wheelSpeed * 0.012;
    };
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keys.current[k] = true;
      if ([' ', 'arrowup', 'arrowdown'].includes(k)) e.preventDefault();
    };
    const up = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    const blur = () => { keys.current = {}; };

    canvas.addEventListener('click', click);
    document.addEventListener('mousemove', mouseMove);
    canvas.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);

    return () => {
      canvas.removeEventListener('click', click);
      document.removeEventListener('mousemove', mouseMove);
      canvas.removeEventListener('wheel', wheel);
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, [camera, gl, startPosition, wheelSpeed]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const k = keys.current;
    const speed = baseSpeed * (k.shift ? 2.8 : 1) * (k.alt ? 0.35 : 1);
    targetVelocity.current.set(0, 0, 0);

    direction.current.set(0, 0, -1).applyQuaternion(camera.quaternion);
    right.current.set(1, 0, 0).applyQuaternion(camera.quaternion);
    if (k.w || k.arrowup) targetVelocity.current.add(direction.current);
    if (k.s || k.arrowdown) targetVelocity.current.sub(direction.current);
    if (k.d) targetVelocity.current.add(right.current);
    if (k.a) targetVelocity.current.sub(right.current);
    if (k[' ']) targetVelocity.current.y += 1;
    if (k.control) targetVelocity.current.y -= 1;

    if (targetVelocity.current.lengthSq() > 0) targetVelocity.current.normalize().multiplyScalar(speed);
    velocity.current.lerp(targetVelocity.current, 1 - Math.exp(-acceleration * dt));
    camera.position.addScaledVector(velocity.current, dt);

    if (Math.abs(wheelMotion.current) > 0.001) {
      const amount = wheelMotion.current * (1 - Math.exp(-10 * dt));
      direction.current.set(0, 0, -1).applyQuaternion(camera.quaternion);
      camera.position.addScaledVector(direction.current, amount);
      wheelMotion.current *= Math.exp(-5 * dt);
    } else {
      wheelMotion.current = 0;
    }
  });

  return null;
}
