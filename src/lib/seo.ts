import type { Metadata } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { site } from "./site";

type Href = Parameters<typeof getPathname>[0]["href"];

export function absolute(locale: Locale, href: Href) {
  return site.url + getPathname({ locale, href });
}

/** canonical + hreflang (con x-default en español). */
export function alternatesFor(locale: Locale, href: Href): Metadata["alternates"] {
  const languages: Record<string, string> = {};
  for (const l of routing.locales) languages[l === "es" ? "es-AR" : "en"] = absolute(l, href);
  languages["x-default"] = absolute(routing.defaultLocale, href);
  return { canonical: absolute(locale, href), languages };
}

export function personJsonLd(locale: Locale, description: string) {
  const home = absolute(locale, "/");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${site.url}/#person`,
        name: site.fullName,
        alternateName: ["Darío Giménez", "Dario Gimenez", "daseg"],
        jobTitle: locale === "es" ? "Desarrollador Full-Stack y Tech Lead" : "Full-Stack Developer and Tech Lead",
        description,
        url: home,
        image: `${site.url}/work/dario.webp`,
        email: `mailto:${site.email}`,
        sameAs: [site.linkedin, site.github],
        address: { "@type": "PostalAddress", addressLocality: site.city, addressCountry: site.country },
        worksFor: { "@type": "Organization", name: "Folkode", url: site.folkode },
        alumniOf: { "@type": "CollegeOrUniversity", name: "Universidad Nacional Guillermo Brown" },
        knowsAbout: [
          "React",
          "Next.js",
          "TypeScript",
          "Node.js",
          "Python",
          "FastAPI",
          "Django",
          "PostgreSQL",
          "Docker",
          "n8n",
          "Scrum",
        ],
        knowsLanguage: ["es", "en"],
      },
      {
        "@type": "ProfessionalService",
        "@id": `${site.url}/#service`,
        name:
          locale === "es"
            ? "Darío Giménez, desarrollo de software a medida"
            : "Darío Giménez, custom software development",
        url: home,
        image: `${site.url}/work/dario.webp`,
        description,
        founder: { "@id": `${site.url}/#person` },
        areaServed: [{ "@type": "City", name: "Buenos Aires" }, { "@type": "Country", name: "Argentina" }, "Remote"],
        address: { "@type": "PostalAddress", addressLocality: site.city, addressCountry: site.country },
        email: site.email,
        serviceType:
          locale === "es"
            ? ["Sistemas de gestión", "ERP", "E-commerce", "Automatización con n8n y WhatsApp"]
            : ["Business management software", "ERP", "E-commerce", "n8n and WhatsApp automation"],
      },
    ],
  };
}

/** Serializa JSON-LD sin permitir cerrar el <script>. */
export function jsonLdString(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
