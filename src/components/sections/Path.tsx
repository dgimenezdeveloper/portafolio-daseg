import type { Dict } from "@/content";

export function Path({ t }: { t: Dict }) {
  const p = t.path;
  return (
    <section id="trayectoria" aria-labelledby="trayectoria-title" className="border-t border-rule bg-surface py-20 lg:py-28">
      <div className="wrap">
        <h2 id="trayectoria-title" className="h2">{p.title}</h2>
        <p className="mt-4 max-w-2xl text-graphite">{p.intro}</p>

        <ol className="mt-12 grid gap-0 md:grid-cols-4">
          {p.steps.map((s, i) => (
            <li key={s.place} className="relative border-t border-rule pt-6 pb-8 md:pr-8">
              <span
                aria-hidden="true"
                className={`absolute -top-[5px] left-0 size-[9px] rounded-full ${i === p.steps.length - 1 ? "bg-endpoint" : "bg-ink"}`}
              />
              <p className="tabular text-sm text-graphite">{s.period}</p>
              <h3 className="mt-2 text-lg font-semibold">{s.place}</h3>
              <p className="text-[0.95rem] text-graphite">{s.role}</p>
              <p className="mt-3 text-[0.95rem]">{s.body}</p>
            </li>
          ))}
        </ol>

        <p className="mt-6 max-w-3xl text-xl font-medium sm:text-2xl">{p.closing}</p>
      </div>
    </section>
  );
}
