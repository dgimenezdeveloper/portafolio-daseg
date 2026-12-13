import type { Dict } from "@/content";
import { TechIcon } from "../TechIcon";

export function Stack({ t }: { t: Dict }) {
  return (
    <section id="stack" aria-labelledby="stack-title" className="border-t border-rule py-20 lg:py-28">
      <div className="wrap grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="stack-title" className="h2">{t.stack.title}</h2>
          <p className="mt-4 text-graphite">{t.stack.intro}</p>
        </div>
        <dl className="lg:col-span-8">
          {t.stack.groups.map((g) => (
            <div key={g.name} className="grid gap-3 border-t border-rule py-5 sm:grid-cols-[10rem_1fr] sm:gap-6">
              <dt className="pt-1 text-[0.95rem] text-graphite">{g.name}</dt>
              <dd>
                <ul className="flex flex-wrap gap-2">
                  {g.items.map((item) => (
                    <li key={item} className="chip">
                      <TechIcon name={item} />
                      {item}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
