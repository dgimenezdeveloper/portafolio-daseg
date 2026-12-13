import type { Dict } from "@/content";
import { PathTimeline } from "../PathTimeline";

export function Path({ t }: { t: Dict }) {
  const p = t.path;
  return (
    <section id="trayectoria" aria-labelledby="trayectoria-title" className="border-t border-rule bg-surface py-20 lg:py-28">
      <div className="wrap">
        <h2 id="trayectoria-title" className="h2">{p.title}</h2>
        <p className="mt-4 max-w-2xl text-graphite">{p.intro}</p>

        <PathTimeline steps={p.steps.length}>
          {p.steps.map((s) => (
            <li key={s.place} className="relative pb-10 pl-9 md:pt-8 md:pr-8 md:pb-0 md:pl-0">
              <span
                aria-hidden="true"
                className="path-dot absolute top-1.5 left-0 size-[9px] rounded-full bg-graphite md:-top-1 md:left-0"
              />
              <p className="tabular text-sm text-graphite">{s.period}</p>
              <h3 className="mt-2 text-lg font-semibold">{s.place}</h3>
              <p className="text-[0.95rem] text-graphite">{s.role}</p>
              <p className="mt-3 text-[0.95rem]">{s.body}</p>
            </li>
          ))}
        </PathTimeline>

        <p className="font-display mt-12 max-w-4xl text-2xl leading-tight sm:text-3xl">{p.closing}</p>

        <div className="mt-16 grid gap-6 border-t border-rule pt-8 lg:grid-cols-12">
          <h3 className="text-[0.95rem] text-graphite lg:col-span-3">{t.education.title}</h3>
          <ul className="grid gap-x-10 gap-y-4 sm:grid-cols-2 lg:col-span-9">
            {t.education.degrees.map((d) => (
              <li key={d.name}>
                <p className="font-semibold leading-snug">{d.name}</p>
                <p className="text-[0.95rem] text-graphite">
                  {d.place}
                  {d.detail ? `. ${d.detail}` : ""}
                </p>
              </li>
            ))}
            <li>
              <p className="font-semibold leading-snug">{t.education.languagesTitle}</p>
              <p className="text-[0.95rem] text-graphite">{t.education.languages}</p>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
