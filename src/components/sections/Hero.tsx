import Image from "next/image";
import type { Dict } from "@/content";
import type { Locale } from "@/i18n/routing";
import { cvFiles, whatsappLink } from "@/lib/site";
import { Flow } from "../Flow";
import { DownloadIcon, WhatsAppIcon } from "../Icons";

export function Hero({ t, locale }: { t: Dict; locale: Locale }) {
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="lab-grid absolute inset-0 -z-10" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[8%] right-[-12%] -z-10 hidden size-[34rem] rounded-full opacity-50 blur-3xl lg:block"
        style={{ background: "radial-gradient(circle, var(--glow), transparent 65%)" }}
      />
      <div className="wrap grid gap-12 pt-12 pb-20 sm:pt-16 lg:grid-cols-12 lg:gap-10 lg:pt-20 lg:pb-28">
      <div className="lg:col-span-7">
        <p className="flex items-center gap-3 text-graphite">
          <Image
            src="/work/dario.webp"
            alt=""
            width={44}
            height={44}
            priority
            className="size-11 rounded-full border border-rule bg-surface object-cover object-top"
          />
          {t.hero.intro}
        </p>
        <h1 id="hero-title" className="display mt-6 max-w-[14ch]">
          {t.hero.title}
        </h1>
        <p className="lede mt-6">{t.hero.lede}</p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a href="#contacto" className="btn btn-primary" data-umami-event="cta-contact-hero">
            {t.hero.cta.contact}
          </a>
          <a
            href={whatsappLink(t.contact.whatsappText)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
            data-umami-event="cta-whatsapp-hero"
          >
            <WhatsAppIcon />
            {t.hero.cta.whatsapp}
          </a>
          <a href={cvFiles[locale]} download className="link inline-flex min-h-11 items-center gap-2 px-2 font-medium" data-umami-event={`cv-download-${locale}`}>
            <DownloadIcon />
            {t.hero.cta.cv}
          </a>
        </div>

        <dl className="record mt-12 max-w-xl">
          {t.hero.facts.map((f) => (
            <div key={f.label} className="contents">
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="lg:col-span-5 lg:pt-14">
        <Flow t={t.flow} />
      </div>
      </div>
    </section>
  );
}
