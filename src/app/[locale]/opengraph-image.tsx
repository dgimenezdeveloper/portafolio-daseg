import { getDict } from "@/content";
import { routing, type Locale } from "@/i18n/routing";
import { ogSize, renderOg } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Darío Giménez";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function Image({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = getDict(locale);
  return renderOg({
    kicker: t.hero.intro,
    title: t.hero.title,
    footer:
      locale === "es"
        ? "Sistemas de gestión, e-commerce y automatización"
        : "Operations software, e-commerce and automation",
  });
}
