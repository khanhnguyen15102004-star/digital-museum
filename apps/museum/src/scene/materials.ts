
import {
  MeshStandardMaterial
} from 'three';

export const wallMaterial = new MeshStandardMaterial({
  color: '#283330',
  roughness: 0.85
});

export const floorMaterial = new MeshStandardMaterial({
  color: '#382a20',
  roughness: 0.32,
  metalness: 0.08
});

export const woodMaterial = new MeshStandardMaterial({
  color: '#65452b',
  roughness: 0.45
});

export const goldMaterial = new MeshStandardMaterial({
  color: '#c3a064',
  metalness: 0.65,
  roughness: 0.28
});
