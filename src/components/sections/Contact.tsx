import type { Dict } from "@/content";
import type { Locale } from "@/i18n/routing";
import { cvFiles, site, whatsappLink } from "@/lib/site";
import { ContactForm } from "../ContactForm";
import { DownloadIcon, GitHubIcon, LinkedInIcon, MailIcon, WhatsAppIcon } from "../Icons";

/** Cierre de la página: una acción principal (el formulario) y los contactos directos. */
export function Contact({ t, locale }: { t: Dict; locale: Locale }) {
  const c = t.contact;
  const direct = [
    { href: `mailto:${site.email}`, label: site.email, icon: MailIcon, event: "cta-email", external: false },
    { href: site.linkedin, label: "LinkedIn", icon: LinkedInIcon, event: "cta-linkedin", external: true },
    { href: site.github, label: "GitHub", icon: GitHubIcon, event: "cta-github", external: true },
  ];

  return (
    <section id="contacto" aria-labelledby="contacto-title" className="border-rule border-t py-20 lg:py-28">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="contacto-title" className="h2">
            {c.title}
          </h2>
          <p className="text-graphite mt-5 text-lg">{c.intro}</p>

          <a
            href={whatsappLink(c.whatsappText)}
            target="_blank"
            rel="noopener noreferrer"
            data-umami-event="cta-whatsapp-contact"
            className="btn btn-secondary mt-8"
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
                  className="link inline-flex items-center gap-2.5 font-medium"
                >
                  <Icon />
                  {label}
                </a>
              </li>
            ))}
          </ul>

          <p className="text-graphite mt-10 text-sm">{c.cvTitle}</p>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
            <a
              href={cvFiles.es}
              download
              hrefLang="es"
              className="link inline-flex items-center gap-2 font-medium"
              data-umami-event="cv-download-es"
            >
              <DownloadIcon /> {c.cvEs}
            </a>
            <a
              href={cvFiles.en}
              download
              hrefLang="en"
              className="link inline-flex items-center gap-2 font-medium"
              data-umami-event="cv-download-en"
            >
              <DownloadIcon /> {c.cvEn}
            </a>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="border-rule bg-surface rounded-2xl border p-6 sm:p-8">
            <ContactForm t={c.form} validation={t.validation} locale={locale} />
          </div>
        </div>
      </div>
    </section>
  );
}
