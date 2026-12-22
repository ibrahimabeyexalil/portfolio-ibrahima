"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

const storageKey = "portfolio-theme";
const themeChangeEvent = "portfolio-theme-change";

type Theme = "light" | "dark";

function readSavedTheme(): Theme {
  try {
    return localStorage.getItem(storageKey) === "dark" ? "dark" : "light";
  } catch (error) {
    console.error("La préférence du thème n’a pas pu être lue.", error);
    return "light";
  }
}

function subscribeToTheme(onChange: () => void) {
  function onStorageChange() {
    document.documentElement.dataset.theme = readSavedTheme();
    onChange();
  }

  window.addEventListener(themeChangeEvent, onChange);
  window.addEventListener("storage", onStorageChange);
  return () => {
    window.removeEventListener(themeChangeEvent, onChange);
    window.removeEventListener("storage", onStorageChange);
  };
}

function getThemeSnapshot(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function getServerThemeSnapshot(): Theme {
  return "light";
}

export default function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  useEffect(() => {
    document.documentElement.dataset.theme = readSavedTheme();
    window.dispatchEvent(new Event(themeChangeEvent));
  }, []);

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;

    try {
      localStorage.setItem(storageKey, nextTheme);
    } catch (error) {
      console.error("La préférence du thème n’a pas pu être enregistrée.", error);
    }

    window.dispatchEvent(new Event(themeChangeEvent));
  }

  const label =
    theme === "dark" ? "Activer le mode clair" : "Activer le mode sombre";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={theme === "dark"}
      title={label}
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-bordure text-principale transition-colors hover:bg-fond-section"
    >
      {theme === "dark" ? (
        <Sun aria-hidden="true" size={20} />
      ) : (
        <Moon aria-hidden="true" size={20} />
      )}
    </button>
  );
}
