import { Link } from "@/i18n/navigation";
import type { Dict } from "@/content";
import type { Locale } from "@/i18n/routing";
import { WorkRecord } from "../Work";
import { LogisticsDiagram } from "../LogisticsDiagram";
import { Frame, frameLabel } from "../Frame";

export function Cases({ t, locale }: { t: Dict; locale: Locale }) {
  const clients = t.works.filter((w) => w.kind === "client");
  const [featured, ...rest] = clients;

  return (
    <section id="clientes" aria-labelledby="clientes-title" className="border-rule border-t py-20 lg:py-28">
      <div className="wrap">
        <h2 id="clientes-title" className="h2">
          {t.cases.title}
        </h2>
        <p className="text-graphite mt-4">{t.cases.intro}</p>

        {/* Caso principal */}
        <article className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <Frame shot={featured.shots[0]} label={frameLabel(featured)} sizes="(min-width: 1024px) 680px, 100vw" />
          </div>
          <div className="lg:col-span-5">
            <h3 className="font-display text-3xl sm:text-4xl">{featured.name}</h3>
            <p className="text-graphite mt-2 text-lg">{featured.what}</p>
            <p className="mt-5">{featured.context}</p>
            <div className="mt-6">
              <WorkRecord work={featured} t={t.record} status={t.status[featured.status]} compact />
            </div>
            <Link
              href={{ pathname: "/proyectos/[slug]", params: { slug: featured.slug } }}
              className="btn btn-secondary mt-7"
            >
              {t.cases.readMore}
              <span className="sr-only">: {featured.name}</span>
            </Link>
          </div>
        </article>

        <div className="mt-16 grid gap-12 lg:grid-cols-2 lg:gap-12">
          {rest.map((w) => (
            <article key={w.slug} className="border-rule flex flex-col border-t pt-8">
              {w.nda ? (
                <LogisticsDiagram locale={locale} title={t.record.diagramTitle} />
              ) : (
                <Frame
                  shot={w.shots[0]}
                  label={frameLabel(w)}
                  sizes="(min-width: 1024px) 540px, 100vw"
                  imgClassName="aspect-[16/8.3] h-auto w-full object-cover object-top"
                />
              )}
              <h3 className="font-display mt-6 text-2xl">{w.name}</h3>
              <p className="text-graphite mt-1">{w.nda ? `${w.what}. ${t.cases.nda}.` : w.what}</p>
              <div className="mt-5">
                <WorkRecord work={w} t={t.record} status={t.status[w.status]} compact />
              </div>
              <Link
                href={{ pathname: "/proyectos/[slug]", params: { slug: w.slug } }}
                className="link mt-5 font-medium"
              >
                {t.cases.readMore}
                <span className="sr-only">: {w.name}</span>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
