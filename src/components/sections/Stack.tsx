import type { Dict } from "@/content";

export function Stack({ t }: { t: Dict }) {
  return (
    <section id="stack" aria-labelledby="stack-title" className="border-t border-rule py-20 lg:py-28">
      <div className="wrap grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="stack-title" className="h2">{t.stack.title}</h2>
          <p className="mt-4 text-graphite">{t.stack.intro}</p>
        </div>
        <dl className="record lg:col-span-8 sm:[grid-template-columns:minmax(7rem,12rem)_1fr]">
          {t.stack.groups.map((g) => (
            <div key={g.name} className="contents">
              <dt>{g.name}</dt>
              <dd>{g.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
