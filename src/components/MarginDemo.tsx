"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import type { Dict } from "@/content";

/**
 * Demo en vivo de la lógica de MargenX: un insumo sube de precio, se
 * recalculan en cascada solo las recetas que lo usan y, si una cae debajo
 * del margen mínimo, se dispara la alerta (como el webhook de n8n real).
 * Datos de ejemplo; el cálculo es el mismo modelo que usa el producto.
 */

const MIN_MARGIN = 0.3;
const BEEF_PER_KG = 9000;
const AUTOPLAY_TO = 50;

type Ingredient = "beef" | "bun" | "cheddar" | "potato";
const price: Record<Exclude<Ingredient, "beef">, number> = { bun: 600, cheddar: 12000, potato: 1500 };

const RECIPES: { qty: Partial<Record<Ingredient, number>>; sale: number }[] = [
  { qty: { beef: 0.3, bun: 1, cheddar: 0.06 }, sale: 7800 },
  { qty: { beef: 0.15, bun: 1, cheddar: 0.03 }, sale: 4200 },
  { qty: { potato: 0.35, cheddar: 0.08 }, sale: 3500 },
];

function compute(increase: number) {
  const beef = BEEF_PER_KG * (1 + increase / 100);
  return RECIPES.map((r) => {
    const cost = Object.entries(r.qty).reduce(
      (sum, [ing, q]) => sum + (ing === "beef" ? beef : price[ing as Exclude<Ingredient, "beef">]) * (q ?? 0),
      0,
    );
    return { cost, sale: r.sale, margin: (r.sale - cost) / r.sale, affected: !!r.qty.beef };
  });
}

type LogLine = { id: number; time: string; text: string; tone: "info" | "alert" | "ok" };

export function MarginDemo({ t, locale }: { t: Dict["demo"]; locale: string }) {
  const [increase, setIncrease] = useState(0);
  const [log, setLog] = useState<LogLine[]>([]);
  const [announce, setAnnounce] = useState("");
  const [elapsed, setElapsed] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const userTouched = useRef(false);
  const lineId = useRef(0);
  const prevBelow = useRef<boolean[]>([false, false, false]);
  const sliderId = useId();

  const nf = useMemo(
    () => new Intl.NumberFormat(locale === "es" ? "es-AR" : "en-US", { maximumFractionDigits: 0 }),
    [locale],
  );
  const pf = useMemo(
    () =>
      new Intl.NumberFormat(locale === "es" ? "es-AR" : "en-US", {
        style: "percent",
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }),
    [locale],
  );
  const msf = useMemo(
    () =>
      new Intl.NumberFormat(locale === "es" ? "es-AR" : "en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    [locale],
  );
  const money = (n: number) => `$${nf.format(Math.round(n))}`;

  const rows = useMemo(() => compute(increase), [increase]);

  // "Commit" del cambio: como si el back-end recibiera el PATCH y reaccionara.
  const commit = useCallback(
    (value: number, fromUser: boolean) => {
      const t0 = performance.now();
      const result = compute(value);
      setElapsed(performance.now() - t0);

      const now = new Date();
      const time = now.toLocaleTimeString(locale === "es" ? "es-AR" : "en-US", { hour12: false });
      const affected = result.filter((r) => r.affected).length;
      const lines: Omit<LogLine, "id">[] = [
        { time, text: t.log.patch, tone: "info" },
        { time, text: t.log.recalc.replace("{n}", String(affected)), tone: "info" },
      ];
      const below = result.map((r) => r.margin < MIN_MARGIN);
      const newly = below.map((b, i) => b && !prevBelow.current[i]);
      result.forEach((r, i) => {
        if (below[i])
          lines.push({
            time,
            text: t.log.below
              .replace("{recipe}", t.recipes[i])
              .replace("{m}", pf.format(r.margin))
              .replace("{min}", pf.format(MIN_MARGIN)),
            tone: "alert",
          });
      });
      if (newly.some(Boolean)) lines.push({ time, text: t.log.alert, tone: "alert" });
      if (!below.some(Boolean)) lines.push({ time, text: t.log.ok, tone: "ok" });
      prevBelow.current = below;

      setLog((prev) => [...prev, ...lines.map((l) => ({ ...l, id: ++lineId.current }))].slice(-6));

      const first = newly.findIndex(Boolean);
      if (fromUser && first >= 0) {
        setAnnounce(
          t.alertLive
            .replace("{recipe}", t.recipes[first])
            .replace("{m}", pf.format(result[first].margin))
            .replace("{min}", pf.format(MIN_MARGIN)),
        );
      }
    },
    [locale, pf, t],
  );

  // Debounce: se "guarda" cuando el usuario deja de mover el control.
  const commitTimer = useRef<number>(0);
  const onChange = (value: number) => {
    userTouched.current = true;
    setIncrease(value);
    window.clearTimeout(commitTimer.current);
    commitTimer.current = window.setTimeout(() => commit(value, true), 260);
  };

  // Autoplay una sola vez cuando la demo entra en pantalla.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        // Arranca cuando el navegador queda libre después de cargar: no compite con el primer render.
        const idle = (cb: () => void) => {
          if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(cb, { timeout: 3000 });
          else setTimeout(cb, 1200);
        };
        const begin = () =>
          idle(() => {
            timer = window.setTimeout(() => {
              const start = performance.now();
              const dur = 1800;
              const step = (now: number) => {
                if (userTouched.current) return;
                const k = Math.min(1, (now - start) / dur);
                const eased = 1 - Math.pow(1 - k, 3);
                setIncrease(Math.round((AUTOPLAY_TO * eased) / 5) * 5);
                if (k < 1) raf = requestAnimationFrame(step);
                else commit(AUTOPLAY_TO, false);
              };
              raf = requestAnimationFrame(step);
            }, 600);
          });
        if (document.readyState === "complete") begin();
        else window.addEventListener("load", begin, { once: true });
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [commit]);

  useEffect(() => () => window.clearTimeout(commitTimer.current), []);

  const affectedCount = rows.filter((r) => r.affected).length;
  const beefNow = BEEF_PER_KG * (1 + increase / 100);

  return (
    <div ref={rootRef} className="demo border-rule bg-surface relative rounded-2xl border p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="border-rule text-ink inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-sm font-medium">
          <span aria-hidden="true" className="bg-endpoint size-1.5 rounded-full" />
          {t.badge}
        </span>
        <span className="font-display text-lg">MargenX</span>
        <span className="text-graphite ml-auto text-sm">{t.sample}</span>
      </div>
      <p className="text-graphite mt-3 text-[0.95rem]">{t.intro}</p>

      {/* Control */}
      <div className="border-rule bg-paper mt-5 rounded-xl border p-4">
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor={sliderId} className="font-medium">
            {t.sliderLabel}
          </label>
          <output htmlFor={sliderId} className="tabular font-display text-endpoint text-xl">
            +{increase}%
          </output>
        </div>
        <input
          id={sliderId}
          type="range"
          min={0}
          max={80}
          step={5}
          value={increase}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-describedby={`${sliderId}-hint`}
          aria-valuetext={`+${increase}% (${money(beefNow)}/kg)`}
          className="demo-range mt-3 w-full"
          style={{ ["--fill" as string]: `${(increase / 80) * 100}%` }}
        />
        <p id={`${sliderId}-hint`} className="text-graphite mt-1 flex justify-between text-sm">
          <span>{t.sliderHint}</span>
          <span className="tabular">{money(beefNow)}/kg</span>
        </p>
      </div>

      {/* Recetas */}
      <table className="mt-5 w-full text-[0.95rem]">
        <caption className="sr-only">{t.summary.replace("{n}", String(affectedCount)).replace("{ms}", "")}</caption>
        <thead>
          <tr className="text-graphite text-left text-sm">
            <th scope="col" className="pb-2 font-normal">
              {t.cols.recipe}
            </th>
            <th scope="col" className="pb-2 text-right font-normal">
              {t.cols.cost}
            </th>
            <th scope="col" className="hidden pb-2 text-right font-normal sm:table-cell">
              {t.cols.price}
            </th>
            <th scope="col" className="w-[38%] pb-2 pl-4 font-normal">
              {t.cols.margin}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const below = r.margin < MIN_MARGIN;
            return (
              <tr key={t.recipes[i]} data-below={below} className="demo-row border-rule border-t">
                <th scope="row" className="py-2.5 pr-2 text-left font-medium">
                  {t.recipes[i]}
                  {!r.affected && <span className="text-graphite block text-xs font-normal">{t.unaffected}</span>}
                </th>
                <td className="tabular py-2.5 text-right">{money(r.cost)}</td>
                <td className="tabular text-graphite hidden py-2.5 text-right sm:table-cell">{money(r.sale)}</td>
                <td className="py-2.5 pl-4">
                  <div className="flex items-center gap-2">
                    <div className="bg-surface-2 relative h-2 flex-1 overflow-hidden rounded-full" aria-hidden="true">
                      <div
                        className="demo-bar h-full w-full rounded-full"
                        style={{ transform: `scaleX(${Math.max(0, Math.min(1, r.margin / 0.6))})` }}
                      />
                      <span
                        className="bg-ink/50 absolute inset-y-0 w-px"
                        style={{ left: `${(MIN_MARGIN / 0.6) * 100}%` }}
                      />
                    </div>
                    <span className="demo-pct tabular w-14 text-right font-semibold">{pf.format(r.margin)}</span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="text-graphite mt-1 text-right text-xs">
        <span aria-hidden="true" className="bg-ink/50 mr-1.5 inline-block h-2.5 w-px translate-y-0.5" />
        {t.minMargin} {pf.format(MIN_MARGIN)}
      </p>

      {/* Log de eventos */}
      <div className="mt-4 rounded-xl bg-[#08141c] p-3.5 text-[#c9d6dd] dark:bg-black/30">
        <div className="mb-2 flex items-center justify-between text-xs text-[#8aa0ad]">
          <span>{t.logTitle}</span>
          {elapsed !== null && (
            <span className="tabular">
              {t.summary
                .replace("{n}", String(affectedCount))
                .replace("{ms}", elapsed < 0.01 ? "<0,01" : msf.format(elapsed))}
            </span>
          )}
        </div>
        <ol className="min-h-[6.5rem] space-y-0.5 font-mono text-[0.76rem] leading-relaxed" aria-label={t.logTitle}>
          {log.length === 0 && (
            <>
              <li className="text-[#8aa0ad]">{t.log.idle.replace("{n}", String(t.recipes.length))}</li>
              <li className="text-[#8aa0ad]">$ _</li>
            </>
          )}
          {log.map((l) => (
            <li key={l.id} className="log-line flex gap-2">
              <span className="shrink-0 text-[#8aa0ad]">{l.time}</span>
              <span className={l.tone === "alert" ? "text-[#f28b82]" : l.tone === "ok" ? "text-[#6cc6a1]" : ""}>
                {l.text}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 text-sm">
        <button
          type="button"
          onClick={() => {
            userTouched.current = true;
            setIncrease(0);
            commit(0, true);
          }}
          className="link font-medium"
        >
          {t.reset}
        </button>
        <Link href={{ pathname: "/proyectos/[slug]", params: { slug: "margenx" } }} className="link font-medium">
          {t.viewCase}
        </Link>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
