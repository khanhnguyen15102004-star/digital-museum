import { tourStops } from '../../config/tour';
import { useMuseumStore } from '../../store/useMuseumStore';

export function TourDirector() {
  const setRoom = useMuseumStore((s) => s.setRoom);

  return (
    <button
      onClick={() => {
        setRoom(tourStops[0].room);
      }}
    >
      Bắt đầu tour
    </button>
  );
}