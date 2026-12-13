"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Envuelve el header: lo compacta al hacer scroll y marca con aria-current
 * el link de la sección visible (sin re-render: toca el DOM directamente).
 */
export function HeaderBar({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const header = ref.current;
    if (!header) return;

    const onScroll = () => header.setAttribute("data-scrolled", String(window.scrollY > 8));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const links = Array.from(header.querySelectorAll<HTMLAnchorElement>("a[data-section]"));
    const sections = links
      .map((a) => document.getElementById(a.dataset.section!))
      .filter((el): el is HTMLElement => !!el);

    const visible = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0);
        let best = "";
        let max = 0;
        for (const [id, r] of visible) if (r > max) [best, max] = [id, r];
        for (const a of links) {
          if (a.dataset.section === best) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.01, 0.25, 0.5, 1] },
    );
    sections.forEach((s) => io.observe(s));

    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  return (
    <header
      ref={ref}
      data-scrolled="false"
      className="site-header sticky top-0 z-30 border-b border-rule bg-paper/85 backdrop-blur-md transition-shadow"
    >
      {children}
    </header>
  );
}
