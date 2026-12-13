import type { Dict } from "@/content";
import type { Locale } from "@/i18n/routing";
import { cvFiles, site, whatsappLink } from "@/lib/site";
import { ContactForm } from "../ContactForm";
import { DownloadIcon, GitHubIcon, LinkedInIcon, MailIcon, WhatsAppIcon } from "../Icons";

/** Cierre en banda magenta: el "punto final" de la página. */
export function Contact({ t, locale }: { t: Dict; locale: Locale }) {
  const c = t.contact;
  const direct = [
    { href: `mailto:${site.email}`, label: site.email, icon: MailIcon, event: "cta-email", external: false },
    { href: site.linkedin, label: "LinkedIn", icon: LinkedInIcon, event: "cta-linkedin", external: true },
    { href: site.github, label: "GitHub", icon: GitHubIcon, event: "cta-github", external: true },
  ];

  return (
    <section
      id="contacto"
      aria-labelledby="contacto-title"
      className="band relative isolate overflow-hidden py-20 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 [background-image:linear-gradient(currentColor_1px,transparent_1px),linear-gradient(90deg,currentColor_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_70%_80%_at_20%_30%,#000_15%,transparent_70%)] [background-size:28px_28px] opacity-[0.14]"
      />
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="contacto-title" className="h2">
            {c.title}
          </h2>
          <p className="mt-5 text-lg">{c.intro}</p>

          <a
            href={whatsappLink(c.whatsappText)}
            target="_blank"
            rel="noopener noreferrer"
            data-umami-event="cta-whatsapp-contact"
            className="btn mt-8 bg-[var(--endpoint-ink)] text-[var(--endpoint)] hover:opacity-90"
          >
            <WhatsAppIcon />
            {c.whatsappCta} {site.phone}
          </a>

          <ul className="mt-8 space-y-3">
            {direct.map(({ href, label, icon: Icon, event, external }) => (
              <li key={label}>
                <a
                  href={href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  data-umami-event={event}
                  className="band-link inline-flex items-center gap-2.5 font-medium"
                >
                  <Icon />
                  {label}
                </a>
              </li>
            ))}
          </ul>

          <p className="mt-10 text-sm">{c.cvTitle}</p>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
            <a
              href={cvFiles.es}
              download
              hrefLang="es"
              className="band-link inline-flex items-center gap-2 font-medium"
              data-umami-event="cv-download-es"
            >
              <DownloadIcon /> {c.cvEs}
            </a>
            <a
              href={cvFiles.en}
              download
              hrefLang="en"
              className="band-link inline-flex items-center gap-2 font-medium"
              data-umami-event="cv-download-en"
            >
              <DownloadIcon /> {c.cvEn}
            </a>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="bg-surface text-ink rounded-2xl p-6 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)] sm:p-8">
            <ContactForm t={c.form} validation={t.validation} locale={locale} />
          </div>
        </div>
      </div>
    </section>
  );
}
