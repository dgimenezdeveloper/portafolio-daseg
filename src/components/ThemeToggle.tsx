"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore, type MouseEvent } from "react";
import { MoonIcon, SunIcon } from "./Icons";

const subscribe = () => () => {};

export function ThemeToggle({ toLight, toDark }: { toLight: string; toDark: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  // Evita desajuste de hidratación: en el servidor no sabemos el tema.
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const isDark = mounted && resolvedTheme === "dark";
  const label = isDark ? toLight : toDark;

  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    const next = isDark ? "light" : "dark";
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduced) {
      setTheme(next);
      return;
    }
    // El nuevo tema se revela en un círculo que nace del botón.
    const r = e.currentTarget.getBoundingClientRect();
    root.style.setProperty("--vt-x", `${r.left + r.width / 2}px`);
    root.style.setProperty("--vt-y", `${r.top + r.height / 2}px`);
    document.startViewTransition(() => {
      root.classList.toggle("dark", next === "dark");
      root.style.colorScheme = next;
      setTheme(next);
    });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="text-graphite hover:text-ink grid size-10 place-items-center rounded-md transition-colors"
    >
      <span className="transition-transform duration-500 hover:rotate-45">{isDark ? <SunIcon /> : <MoonIcon />}</span>
    </button>
  );
}
