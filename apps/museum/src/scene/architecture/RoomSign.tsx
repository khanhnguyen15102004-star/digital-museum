import { Text } from '@react-three/drei';

interface RoomSignProps {
  label?: string;
  title?: string;
  position?: [number, number, number];
}

export function RoomSign({
  label,
  title,
  position = [0, 3.5, -5.8]
}: RoomSignProps) {
  return (
    <Text
      position={position}
      fontSize={0.3}
      color="#e5c58c"
      anchorX="center"
      anchorY="middle"
    >
      {title ?? label ?? ''}
    </Text>
  );
}