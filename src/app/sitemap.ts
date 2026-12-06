import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { workSlugs } from "@/content";
import { absolute } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const hrefs = [
    { href: "/" as const, priority: 1 },
    ...workSlugs.map((slug) => ({ href: { pathname: "/proyectos/[slug]" as const, params: { slug } }, priority: 0.7 })),
  ];

  return hrefs.flatMap(({ href, priority }) =>
    routing.locales.map((locale) => ({
      url: absolute(locale, href),
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: locale === routing.defaultLocale ? priority : priority - 0.1,
      alternates: {
        languages: {
          "es-AR": absolute("es", href),
          en: absolute("en", href),
          "x-default": absolute("es", href),
        },
      },
    })),
  );
}
