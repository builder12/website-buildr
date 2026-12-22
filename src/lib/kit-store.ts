import { create } from "zustand";
import { persist } from "zustand/middleware";

type KitState = {
  names: string[];
  toggle: (name: string) => void;
  clear: () => void;
};

export const useKit = create<KitState>()(
  persist(
    (set, get) => ({
      names: [],
      toggle: (name) => {
        const names = get().names;
        set({
          names: names.includes(name) ? names.filter((item) => item !== name) : [...names, name],
        });
      },
      clear: () => set({ names: [] }),
    }),
    { name: "ai-skills-kit" },
  ),
);
