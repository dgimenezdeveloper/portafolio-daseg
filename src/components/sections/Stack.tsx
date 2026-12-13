import type { Dict } from "@/content";
import { TechIcon } from "../TechIcon";

export function Stack({ t }: { t: Dict }) {
  return (
    <section id="stack" aria-labelledby="stack-title" className="border-rule border-t py-20 lg:py-28">
      <div className="wrap grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="stack-title" className="h2">
            {t.stack.title}
          </h2>
          <p className="text-graphite mt-4">{t.stack.intro}</p>
        </div>
        <dl className="lg:col-span-8">
          {t.stack.groups.map((g) => (
            <div key={g.name} className="border-rule grid gap-3 border-t py-5 sm:grid-cols-[10rem_1fr] sm:gap-6">
              <dt className="text-graphite pt-1 text-[0.95rem]">{g.name}</dt>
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
