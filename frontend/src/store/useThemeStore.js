import { create } from 'zustand'

export const useThemeStore = create((set) => ({
  theme: localStorage.getItem("localTheme") || "coffee",
  setTheme: (theme) => {
    localStorage.setItem("localTheme", theme);
    set({ theme });
  },
}))
