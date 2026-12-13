"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Riel de la trayectoria que se llena del color de acento con el scroll, como una
 * titulación que avanza hasta su punto final. Escribe una CSS var: sin re-render.
 */
export function PathTimeline({ children, steps }: { children: ReactNode; steps: number }) {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const ol = ref.current;
    if (!ol) return;
    const dots = Array.from(ol.querySelectorAll<HTMLElement>(".path-dot"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const paint = (p: number) => {
      ol.style.setProperty("--p", p.toFixed(3));
      dots.forEach((d, i) => d.setAttribute("data-reached", String(p >= i / Math.max(steps - 1, 1) - 0.001)));
    };

    if (reduced) {
      paint(1);
      return;
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const r = ol.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 cuando el riel entra por abajo del 75 % de la pantalla, 1 cuando su final pasa el 45 %.
      const start = vh * 0.75;
      const end = vh * 0.45;
      const p = (start - r.top) / (start - end + r.height * (window.innerWidth >= 768 ? 0.2 : 1));
      paint(Math.min(1, Math.max(0, p)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [steps]);

  return (
    <ol ref={ref} className="relative mt-12 grid md:grid-cols-4">
      <span
        aria-hidden="true"
        className="bg-rule absolute top-2 bottom-0 left-1 w-px md:top-0 md:right-0 md:bottom-auto md:left-0 md:h-px md:w-auto"
      />
      <span
        aria-hidden="true"
        className="path-progress bg-graphite absolute top-2 bottom-0 left-1 w-px md:top-0 md:right-0 md:bottom-auto md:left-0 md:h-px md:w-auto"
      />
      {children}
    </ol>
  );
}
