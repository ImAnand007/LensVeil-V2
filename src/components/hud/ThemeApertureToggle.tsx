"use client";
import { useEffect } from "react";
import { Sun, Moon } from "lucide-react";
import { useGalleryStore } from "@/store/useGalleryStore";

export function ThemeApertureToggle() {
  const { themeMode, toggleTheme } = useGalleryStore();

  useEffect(() => {
    document.documentElement.dataset.theme = themeMode;
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "t" && !e.metaKey && !e.ctrlKey) toggleTheme();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [themeMode, toggleTheme]);

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm backdrop-blur-md"
    >
      {themeMode === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      <span>{themeMode === "dark" ? "Daylight Lightroom" : "Obsidian Darkroom"}</span>
    </button>
  );
}
