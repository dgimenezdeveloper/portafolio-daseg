"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link } from "@/i18n/navigation";
import type { Dict } from "@/content";
import { PauseIcon, PlayIcon } from "./Icons";

const STEP_MS = 1700;
const HOLD_MS = 2600;

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/**
 * Un caso real recorrido paso a paso. El paso activo "vira" al magenta,
 * como el punto final de una titulación. Respeta reduce-motion y se puede pausar.
 */
export function Flow({ t }: { t: Dict["flow"] }) {
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  const [caseIndex, setCaseIndex] = useState(0);
  const [step, setStep] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const rootRef = useRef<HTMLElement>(null);

  const current = t.cases[caseIndex];
  const last = current.steps.length - 1;
  const running = !reduced && !userPaused && !hovering;
  // Sin animación se muestra el recorrido completo.
  const shownStep = reduced ? last : step;

  const nextCase = useCallback(() => {
    setCaseIndex((i) => (i + 1) % t.cases.length);
    setStep(0);
  }, [t.cases.length]);

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(
      () => (step < last ? setStep(step + 1) : nextCase()),
      step < last ? STEP_MS : HOLD_MS,
    );
    return () => window.clearTimeout(id);
  }, [running, step, last, nextCase]);

  return (
    <figure
      ref={rootRef}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={(e) => {
        if (!rootRef.current?.contains(e.relatedTarget as Node)) setHovering(false);
      }}
      className="rounded-xl border border-rule bg-surface p-5 sm:p-7"
    >
      <figcaption className="flex items-baseline justify-between gap-3">
        <span className="text-sm text-graphite">{t.label}</span>
        <span className="tabular text-sm text-graphite" aria-hidden="true">
          {caseIndex + 1}/{t.cases.length}
        </span>
      </figcaption>
      <p className="h3 mt-2 min-h-[3.25rem]">{current.title}</p>

      <ol className="relative mt-5">
        {/* Riel y avance */}
        <span aria-hidden="true" className="absolute top-3 bottom-3 left-[0.6875rem] w-px bg-rule" />
        <span
          aria-hidden="true"
          className="flow-drop absolute top-3 left-[0.6875rem] w-px origin-top bg-endpoint"
          style={{ height: "calc(100% - 1.5rem)", transform: `scaleY(${shownStep / last})` }}
        />
        {current.steps.map((s, i) => {
          const state = i < shownStep ? "done" : i === shownStep ? "active" : "todo";
          return (
            <li
              key={`${caseIndex}-${i}`}
              data-active={state === "active"}
              className="flow-step relative flex gap-4 rounded-lg py-2.5 pr-2"
            >
              <span
                aria-hidden="true"
                className={[
                  "flow-dot relative z-10 mt-0.5 grid size-[1.375rem] shrink-0 place-items-center rounded-full border-2 bg-surface transition-colors duration-300",
                  state === "active" ? "border-endpoint bg-endpoint" : state === "done" ? "border-endpoint" : "border-rule",
                ].join(" ")}
              >
                {state === "done" && <span className="size-2 rounded-full bg-endpoint" />}
              </span>
              <span className="flex flex-col">
                <span className={state === "todo" ? "text-graphite" : "text-ink"}>{s.label}</span>
                <span className="text-sm text-graphite">{s.tech}</span>
              </span>
            </li>
          );
        })}
      </ol>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-rule pt-4 text-sm">
        {!reduced && (
          <button
            type="button"
            onClick={() => setUserPaused((p) => !p)}
            aria-label={userPaused ? t.play : t.pause}
            className="grid size-9 place-items-center rounded-md border border-rule text-graphite hover:text-ink"
          >
            {userPaused ? <PlayIcon /> : <PauseIcon />}
          </button>
        )}
        <button type="button" onClick={nextCase} className="link font-medium">
          {t.next}
        </button>
        <Link
          href={{ pathname: "/proyectos/[slug]", params: { slug: current.slug } }}
          className="link ml-auto font-medium"
        >
          {t.viewCase}
        </Link>
      </div>
    </figure>
  );
}
