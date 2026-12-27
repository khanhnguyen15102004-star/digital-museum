import type { Vector3 } from 'three';
export function clampToRoom(position: Vector3, halfWidth = 6.8, halfDepth = 5.8) {
  position.x = Math.max(-halfWidth, Math.min(halfWidth, position.x));
  position.z = Math.max(-halfDepth, Math.min(halfDepth, position.z));
  position.y = Math.max(1.2, Math.min(2.2, position.y));
  return position;
}
