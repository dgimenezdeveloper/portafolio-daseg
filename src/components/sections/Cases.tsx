import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { Dict } from "@/content";
import type { Locale } from "@/i18n/routing";
import { WorkRecord } from "../Work";
import { LogisticsDiagram } from "../LogisticsDiagram";

export function Cases({ t, locale }: { t: Dict; locale: Locale }) {
  const clients = t.works.filter((w) => w.kind === "client");
  const [featured, ...rest] = clients;

  return (
    <section id="clientes" aria-labelledby="clientes-title" className="border-t border-rule py-20 lg:py-28">
      <div className="wrap">
        <h2 id="clientes-title" className="h2">{t.cases.title}</h2>
        <p className="mt-4 text-graphite">{t.cases.intro}</p>

        {/* Caso principal */}
        <article className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="shot">
              <Image
                src={featured.shots[0].src}
                alt={featured.shots[0].alt}
                width={featured.shots[0].width}
                height={featured.shots[0].height}
                sizes="(min-width: 1024px) 680px, 100vw"
                className="h-auto w-full"
              />
            </div>
          </div>
          <div className="lg:col-span-5">
            <h3 className="text-3xl font-bold tracking-tight">{featured.name}</h3>
            <p className="mt-2 text-lg text-graphite">{featured.what}</p>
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
            <article key={w.slug} className="flex flex-col border-t border-rule pt-8">
              {w.nda ? (
                <LogisticsDiagram locale={locale} title={t.record.diagramTitle} />
              ) : (
                <div className="shot">
                  <Image
                    src={w.shots[0].src}
                    alt={w.shots[0].alt}
                    width={w.shots[0].width}
                    height={w.shots[0].height}
                    sizes="(min-width: 1024px) 540px, 100vw"
                    className="aspect-[16/8.3] h-auto w-full object-cover object-top"
                  />
                </div>
              )}
              <h3 className="h3 mt-6">{w.name}</h3>
              <p className="mt-1 text-graphite">{w.nda ? `${w.what}. ${t.cases.nda}.` : w.what}</p>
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
