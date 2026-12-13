import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["es", "en"],
  defaultLocale: "es",
  localePrefix: "as-needed",
  pathnames: {
    "/": "/",
    "/proyectos/[slug]": {
      es: "/proyectos/[slug]",
      en: "/projects/[slug]",
    },
  },
});

export type Locale = (typeof routing.locales)[number];
