import { create } from "zustand";
import { persist } from "zustand/middleware";

interface TourState {
  isOpen: boolean;
  /** User yang sudah pernah melihat tur di browser ini, supaya tur hanya muncul sendiri satu kali. */
  seenBy: number[];
  startTour: () => void;
  finishTour: (userId: number | undefined) => void;
}

export const useTourStore = create<TourState>()(
  persist(
    (set) => ({
      isOpen: false,
      seenBy: [],
      startTour: () => set({ isOpen: true }),
      finishTour: (userId) =>
        set(({ seenBy }) => ({
          isOpen: false,
          seenBy: userId === undefined || seenBy.includes(userId) ? seenBy : [...seenBy, userId],
        })),
    }),
    { name: "welcome-tour", partialize: ({ seenBy }) => ({ seenBy }) }
  )
);
