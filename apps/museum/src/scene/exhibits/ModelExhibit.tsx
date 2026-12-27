import { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { Box3, Mesh, MeshStandardMaterial, Vector3 } from 'three';

// Tự co mô hình cho vừa khung (width x height x width), đáy nằm tại y = 0.
export function ModelExhibit({
  url,
  width = 12,
  height = 14,
}: {
  url: string;
  width?: number;
  height?: number;
}) {
  const { scene } = useGLTF(url);

  const { model, scale, offset } = useMemo(() => {
    // Clone để bệ trưng bày và khung chi tiết không giành nhau cùng một object.
    const model = scene.clone(true);

    model.traverse((node) => {
      if (node instanceof Mesh && node.material instanceof MeshStandardMaterial) {
        node.material = node.material.clone();
        // Không có environment map nên vật liệu quá "kim loại" sẽ bị đen.
        node.material.metalness = Math.min(node.material.metalness, 0.2);
      }
    });

    const box = new Box3().setFromObject(model);
    const size = box.getSize(new Vector3());
    const center = box.getCenter(new Vector3());
    const scale = Math.min(
      width / Math.max(size.x, size.z, 0.001),
      height / Math.max(size.y, 0.001)
    );

    return { model, scale, offset: [-center.x, -box.min.y, -center.z] as const };
  }, [scene, width, height]);

  return (
    <group scale={scale}>
      <primitive object={model} position={offset} />
    </group>
  );
}
