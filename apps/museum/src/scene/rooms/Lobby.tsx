import { Room } from '../architecture/Room';
import { RoomSign } from '../architecture/RoomSign';
export function Lobby() { return <group><Room position={[0, 0, 0]} width={14} depth={12} /><RoomSign title="SẢNH CHÍNH" /></group>; }
