import type { Dict } from "@/content";

export function Education({ t }: { t: Dict }) {
  const e = t.education;
  return (
    <section id="formacion" aria-labelledby="formacion-title" className="border-t border-rule py-20 lg:py-28">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 id="formacion-title" className="h2">{e.title}</h2>
          <ul className="mt-8">
            {e.degrees.map((d) => (
              <li key={d.name} className="border-t border-rule py-5">
                <h3 className="text-lg font-semibold">{d.name}</h3>
                <p className="text-graphite">{d.place}</p>
                {d.detail && <p className="mt-1 text-[0.95rem]">{d.detail}</p>}
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-5 lg:pt-16">
          <h3 className="h3">{e.coursesTitle}</h3>
          <ul className="mt-4 space-y-2 text-[0.95rem]">
            {e.courses.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <h3 className="h3 mt-10">{e.languagesTitle}</h3>
          <p className="mt-3 text-[0.95rem]">{e.languages}</p>
        </div>
      </div>
    </section>
  );
}
