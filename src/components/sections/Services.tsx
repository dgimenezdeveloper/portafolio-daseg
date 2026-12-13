import type { Dict } from "@/content";

export function Services({ t }: { t: Dict }) {
  const s = t.services;
  return (
    <section id="servicios" aria-labelledby="servicios-title" className="border-rule border-t py-20 lg:py-28">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="servicios-title" className="h2 lg:col-span-7">
            {s.title}
          </h2>
          <p className="text-graphite lg:col-span-5">{s.intro}</p>
        </div>

        <ul className="border-rule mt-12 border-b">
          {s.items.map((item) => (
            <li key={item.title} className="border-rule grid gap-3 border-t py-8 lg:grid-cols-12 lg:gap-8">
              <h3 className="font-display text-[1.35rem] leading-tight sm:text-2xl lg:col-span-4">{item.title}</h3>
              <p className="lg:col-span-5">{item.body}</p>
              <p className="text-graphite text-sm lg:col-span-3 lg:pt-1">{item.example}</p>
            </li>
          ))}
        </ul>

        <div className="mt-16 grid gap-8 lg:grid-cols-12">
          <h3 className="font-display text-2xl lg:col-span-3">{s.audienceTitle}</h3>
          <ul className="grid gap-6 sm:grid-cols-3 lg:col-span-9">
            {s.audiences.map((a) => (
              <li key={a.title} className="border-rule border-t pt-5">
                <p className="font-medium">{a.title}</p>
                <p className="text-graphite mt-1 text-[0.95rem]">{a.body}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-12">
          <h3 className="font-display text-2xl lg:col-span-3">{s.processTitle}</h3>
          <ol className="grid gap-6 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-4">
            {s.process.map((p, i) => (
              <li key={p.title} className="border-rule border-t pt-5">
                <span className="tabular font-display text-graphite text-3xl">{i + 1}</span>
                <p className="mt-2 font-medium">{p.title}</p>
                <p className="text-graphite mt-1 text-[0.95rem]">{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
