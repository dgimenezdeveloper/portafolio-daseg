import type { Dict } from "@/content";
import { PathTimeline } from "../PathTimeline";

export function Path({ t }: { t: Dict }) {
  const p = t.path;
  return (
    <section
      id="trayectoria"
      aria-labelledby="trayectoria-title"
      className="border-rule bg-surface border-t py-20 lg:py-28"
    >
      <div className="wrap">
        <h2 id="trayectoria-title" className="h2">
          {p.title}
        </h2>
        <p className="text-graphite mt-4 max-w-2xl">{p.intro}</p>

        <PathTimeline steps={p.steps.length}>
          {p.steps.map((s, i) => (
            <li key={s.place} className="relative pb-10 pl-9 md:pt-8 md:pr-8 md:pb-0 md:pl-0">
              <span
                aria-hidden="true"
                data-current={i === p.steps.length - 1}
                className="path-dot bg-graphite absolute top-2 left-0 size-2 rounded-full md:-top-1 md:left-0"
              />
              <p className="tabular text-graphite text-sm">{s.period}</p>
              <h3 className="mt-2 text-lg font-semibold">{s.place}</h3>
              <p className="text-graphite text-[0.95rem]">{s.role}</p>
              <p className="mt-3 text-[0.95rem]">{s.body}</p>
            </li>
          ))}
        </PathTimeline>

        <p className="font-display mt-12 max-w-4xl text-2xl leading-tight sm:text-3xl">{p.closing}</p>

        <div className="border-rule mt-16 grid gap-6 border-t pt-8 lg:grid-cols-12">
          <h3 className="text-graphite text-[0.95rem] lg:col-span-3">{t.education.title}</h3>
          <ul className="grid gap-x-10 gap-y-4 sm:grid-cols-2 lg:col-span-9">
            {t.education.degrees.map((d) => (
              <li key={d.name}>
                <p className="leading-snug font-semibold">{d.name}</p>
                <p className="text-graphite text-[0.95rem]">
                  {d.place}
                  {d.detail ? `. ${d.detail}` : ""}
                </p>
              </li>
            ))}
            <li>
              <p className="leading-snug font-semibold">{t.education.languagesTitle}</p>
              <p className="text-graphite text-[0.95rem]">{t.education.languages}</p>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
