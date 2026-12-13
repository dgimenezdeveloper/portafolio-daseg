"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";

type Preview = { src: string; alt: string; width: number; height: number; label: string } | null;

/**
 * Al pasar el mouse por una fila, muestra la captura del proyecto siguiendo
 * al cursor. Solo con puntero fino y sin "reducir movimiento"; es decorativa
 * (la fila ya tiene su enlace y texto).
 */
export function ProjectsHover({ previews, children }: { previews: Preview[]; children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const [index, setIndex] = useState<number | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const current = index !== null ? previews[index] : null;

  return (
    <div
      onPointerMove={(e) => {
        if (!enabled) return;
        const row = (e.target as HTMLElement).closest<HTMLElement>("[data-preview]");
        const i = row ? Number(row.dataset.preview) : null;
        if (i !== index) setIndex(i);
        const box = boxRef.current;
        if (box) {
          const w = box.offsetWidth;
          const x = Math.min(e.clientX + 28, window.innerWidth - w - 16);
          box.style.setProperty("--x", `${x}px`);
          box.style.setProperty("--y", `${e.clientY - 90}px`);
        }
      }}
      onPointerLeave={() => setIndex(null)}
    >
      {children}
      {enabled && (
        <div ref={boxRef} aria-hidden="true" className="project-preview" data-visible={!!current}>
          {previews.map(
            (p, i) =>
              p && (
                <div key={p.src} className={`frame ${i === index ? "block" : "hidden"}`}>
                  <div className="frame-bar">
                    <span className="frame-dots">
                      <span />
                      <span />
                      <span />
                    </span>
                    <span className="frame-url">{p.label}</span>
                  </div>
                  <Image src={p.src} alt="" width={p.width} height={p.height} sizes="352px" className="h-auto w-full" />
                </div>
              ),
          )}
        </div>
      )}
    </div>
  );
}
