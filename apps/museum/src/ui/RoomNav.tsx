import {
  rooms
} from '../config/rooms';

export function RoomNav({
  active,
  onChange
}: {
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {rooms.map((room) => (
        <button
          key={room.id}
          onClick={() => onChange(room.id)}
          className={`rounded-full px-3 py-2 text-sm transition ${
            active === room.id
              ? 'bg-amber-200 text-black'
              : 'bg-white/10 text-white hover:bg-white/20'
          }`}
        >
          {room.name}
        </button>
      ))}
    </div>
  );
}