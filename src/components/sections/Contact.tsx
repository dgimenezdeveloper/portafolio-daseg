import type { Dict } from "@/content";
import type { Locale } from "@/i18n/routing";
import { cvFiles, site, whatsappLink } from "@/lib/site";
import { ContactForm } from "../ContactForm";
import { DownloadIcon, GitHubIcon, LinkedInIcon, MailIcon, WhatsAppIcon } from "../Icons";

export function Contact({ t, locale }: { t: Dict; locale: Locale }) {
  const c = t.contact;
  const direct = [
    { href: whatsappLink(c.whatsappText), label: c.whatsappCta, detail: site.phone, icon: WhatsAppIcon, event: "cta-whatsapp-contact", external: true },
    { href: `mailto:${site.email}`, label: c.emailCta, detail: site.email, icon: MailIcon, event: "cta-email", external: false },
    { href: site.linkedin, label: "LinkedIn", detail: "in/daseg", icon: LinkedInIcon, event: "cta-linkedin", external: true },
    { href: site.github, label: "GitHub", detail: "dgimenezdeveloper", icon: GitHubIcon, event: "cta-github", external: true },
  ];

  return (
    <section id="contacto" aria-labelledby="contacto-title" className="relative isolate overflow-hidden border-t border-rule py-20 lg:py-28">
      <div aria-hidden="true" className="lab-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_80%_at_25%_40%,#000_20%,transparent_75%)]" />
      <div className="wrap grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="contacto-title" className="h2">{c.title}</h2>
          <p className="mt-4 text-graphite">{c.intro}</p>

          <h3 className="mt-10 text-sm text-graphite">{c.direct}</h3>
          <ul className="mt-2">
            {direct.map(({ href, label, detail, icon: Icon, event, external }) => (
              <li key={label} className="border-t border-rule">
                <a
                  href={href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  data-umami-event={event}
                  className="group flex items-center gap-3 py-3"
                >
                  <Icon className="text-graphite group-hover:text-endpoint" />
                  <span className="font-medium">{label}</span>
                  <span className="ml-auto truncate text-[0.95rem] text-graphite">{detail}</span>
                </a>
              </li>
            ))}
          </ul>

          <h3 className="mt-10 text-sm text-graphite">{c.cvTitle}</h3>
          <div className="mt-3 flex flex-wrap gap-3">
            <a href={cvFiles.es} download hrefLang="es" className="btn btn-secondary" data-umami-event="cv-download-es">
              <DownloadIcon /> {c.cvEs}
            </a>
            <a href={cvFiles.en} download hrefLang="en" className="btn btn-secondary" data-umami-event="cv-download-en">
              <DownloadIcon /> {c.cvEn}
            </a>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactForm t={c.form} validation={t.validation} locale={locale} />
        </div>
      </div>
    </section>
  );
}
