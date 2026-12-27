import { create } from 'zustand';

interface MuseumState {
  room: string;
  selectedArtifact: string | null;
  locale: string;

  setRoom: (room: string) => void;
  selectArtifact: (id: string | null) => void;
  setLocale: (locale: string) => void;
}

export const useMuseumStore = create<MuseumState>((set) => ({
  room: 'lobby',
  selectedArtifact: null,
  locale: 'vi',

  setRoom: (room) => set({ room }),

  selectArtifact: (id) =>
    set({ selectedArtifact: id }),

  setLocale: (locale) =>
    set({ locale })
}));