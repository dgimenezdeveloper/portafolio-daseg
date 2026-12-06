import type { Dict } from "@/content";

export function Services({ t }: { t: Dict }) {
  const s = t.services;
  return (
    <section id="servicios" aria-labelledby="servicios-title" className="border-t border-rule py-20 lg:py-28">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="servicios-title" className="h2">{s.title}</h2>
          <p className="mt-4 text-graphite">{s.intro}</p>
        </div>

        <div className="lg:col-span-8">
          <ul className="grid gap-x-10 sm:grid-cols-2">
            {s.items.map((item) => (
              <li key={item.title} className="border-t border-rule py-6">
                <h3 className="h3">{item.title}</h3>
                <p className="mt-2">{item.body}</p>
                <p className="mt-3 text-sm text-graphite">{item.example}</p>
              </li>
            ))}
          </ul>

          <h3 className="h3 mt-14">{s.processTitle}</h3>
          <ol className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {s.process.map((p, i) => (
              <li key={p.title} className="border-t-2 border-ink pt-4">
                <span className="tabular text-sm text-graphite">{i + 1}</span>
                <p className="mt-1 font-semibold">{p.title}</p>
                <p className="mt-1 text-[0.95rem] text-graphite">{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
