import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { getDict, getWork, workSlugs } from "@/content";
import { alternatesFor, absolute, jsonLdString } from "@/lib/seo";
import { site, whatsappLink } from "@/lib/site";
import { WorkRecord } from "@/components/Work";
import { LogisticsDiagram } from "@/components/LogisticsDiagram";
import { ArrowLeftIcon, WhatsAppIcon } from "@/components/Icons";

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => workSlugs.map((slug) => ({ locale, slug })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const work = getWork(locale, slug);
  if (!work) return {};
  const title = `${work.name}: ${work.what}`;
  const href = { pathname: "/proyectos/[slug]" as const, params: { slug } };
  return {
    title,
    description: `${work.context} ${work.stack.slice(0, 6).join(", ")}.`,
    alternates: alternatesFor(locale, href),
    openGraph: { type: "article", title, url: absolute(locale, href) },
  };
}

export default async function WorkPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = getDict(locale);
  const work = getWork(locale, slug);
  if (!work) notFound();

  const index = t.works.findIndex((w) => w.slug === work.slug);
  const next = t.works[(index + 1) % t.works.length];
  const href = { pathname: "/proyectos/[slug]" as const, params: { slug } };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: work.name,
    headline: work.what,
    description: work.context,
    url: absolute(locale, href),
    inLanguage: locale,
    author: { "@id": `${site.url}/#person` },
    keywords: work.stack.join(", "),
    ...(work.shots[0] ? { image: site.url + work.shots[0].src } : {}),
  };

  return (
    <article className="wrap pt-10 pb-20 lg:pt-14 lg:pb-28">
      <Link href={{ pathname: "/", hash: "proyectos" }} className="link inline-flex items-center gap-2 text-graphite">
        <ArrowLeftIcon />
        {t.record.back}
      </Link>

      <header className="mt-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-graphite">{work.kind === "client" ? (work.nda ? t.cases.nda : t.cases.title) : t.projects.title}</p>
          <h1 className="display mt-3">{work.name}</h1>
          <p className="lede mt-5">{work.what}</p>
          <p className="mt-6 max-w-2xl">{work.context}</p>
        </div>
        <div className="lg:col-span-5 lg:pt-10">
          <WorkRecord work={work} t={t.record} status={t.status[work.status]} />
        </div>
      </header>

      <section aria-labelledby="built-title" className="mt-16 grid gap-10 border-t border-rule pt-10 lg:grid-cols-12">
        <h2 id="built-title" className="h3 lg:col-span-4">{t.record.built}</h2>
        <div className="lg:col-span-8">
          <ul className="space-y-3">
            {work.built.map((b) => (
              <li key={b} className="flex gap-3">
                <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-endpoint" />
                {b}
              </li>
            ))}
          </ul>
          {work.next && (
            <p className="mt-8 border-l-2 border-endpoint pl-4">
              <span className="font-semibold">{t.record.next}. </span>
              {work.next}
            </p>
          )}
        </div>
      </section>

      {work.nda && (
        <section className="mt-16">
          <LogisticsDiagram locale={locale} title={t.record.diagramTitle} />
          <p className="mt-4 max-w-2xl text-[0.95rem] text-graphite">{t.record.ndaNote}</p>
        </section>
      )}

      {work.shots.length > 0 && (
        <section className="mt-16 grid gap-8">
          {work.shots.map((s, i) => (
            <figure key={s.src}>
              <div className="shot">
                <Image
                  src={s.src}
                  alt={s.alt}
                  width={s.width}
                  height={s.height}
                  sizes="(min-width: 1152px) 1152px, 100vw"
                  priority={i === 0}
                  className="h-auto w-full"
                />
              </div>
              <figcaption className="mt-2 text-sm text-graphite">{s.alt}</figcaption>
            </figure>
          ))}
        </section>
      )}

      <aside className="mt-20 flex flex-col gap-6 rounded-xl border border-rule bg-surface p-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="h3">{t.record.talk}</p>
        <div className="flex flex-wrap gap-3">
          <Link href={{ pathname: "/", hash: "contacto" }} className="btn btn-primary">
            {t.nav.contact}
          </Link>
          <a
            href={whatsappLink(t.contact.whatsappText)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
            data-umami-event="cta-whatsapp-case"
          >
            <WhatsAppIcon /> {t.contact.whatsappCta}
          </a>
        </div>
      </aside>

      <nav aria-label={t.nav.projects} className="mt-12 border-t border-rule pt-6">
        <Link href={{ pathname: "/proyectos/[slug]", params: { slug: next.slug } }} className="group block">
          <span className="text-sm text-graphite">{locale === "es" ? "Siguiente" : "Next"}</span>
          <span className="block text-2xl font-semibold transition-colors group-hover:text-endpoint">{next.name}</span>
        </Link>
      </nav>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
    </article>
  );
}
