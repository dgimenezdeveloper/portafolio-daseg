import { getDict, getWork, workSlugs } from "@/content";
import { routing, type Locale } from "@/i18n/routing";
import { ogSize, renderOg } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Darío Giménez";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => workSlugs.map((slug) => ({ locale, slug })));
}

export default async function Image({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params;
  const t = getDict(locale);
  const work = getWork(locale, slug)!;
  return renderOg({
    kicker: work.name,
    title: work.what,
    footer: `${t.status[work.status]} · Darío Giménez`,
  });
}
