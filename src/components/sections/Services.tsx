import type { Dict } from "@/content";

export function Services({ t }: { t: Dict }) {
  const s = t.services;
  return (
    <section id="servicios" aria-labelledby="servicios-title" className="border-t border-rule py-20 lg:py-28">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="servicios-title" className="h2 lg:col-span-7">{s.title}</h2>
          <p className="text-graphite lg:col-span-5">{s.intro}</p>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2">
          {s.items.map((item) => (
            <li key={item.title} className="tile flex flex-col p-6 sm:p-8">
              <h3 className="font-display text-[1.35rem] leading-tight sm:text-2xl">{item.title}</h3>
              <p className="mt-3 flex-1 text-[1.02rem]">{item.body}</p>
              <p className="mt-6 text-sm text-graphite">{item.example}</p>
            </li>
          ))}
        </ul>

        <div className="mt-16 grid gap-8 lg:grid-cols-12">
          <h3 className="font-display text-2xl lg:col-span-3">{s.processTitle}</h3>
          <ol className="grid gap-6 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-4">
            {s.process.map((p, i) => (
              <li key={p.title} className="relative border-t-2 border-rule pt-5">
                <span aria-hidden="true" className="absolute -top-0.5 left-0 h-0.5 w-10 bg-endpoint" />
                <span className="tabular font-display text-3xl text-endpoint">{i + 1}</span>
                <p className="mt-2 font-semibold">{p.title}</p>
                <p className="mt-1 text-[0.95rem] text-graphite">{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
