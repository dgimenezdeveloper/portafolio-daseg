import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getDict } from "@/content";
import { Hero } from "@/components/sections/Hero";
import { Services } from "@/components/sections/Services";
import { Cases } from "@/components/sections/Cases";
import { Projects } from "@/components/sections/Projects";
import { Stack } from "@/components/sections/Stack";
import { Path } from "@/components/sections/Path";
import { Education } from "@/components/sections/Education";
import { Contact } from "@/components/sections/Contact";

export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = getDict(locale);

  return (
    <>
      <Hero t={t} locale={locale} />
      <Services t={t} />
      <Cases t={t} locale={locale} />
      <Projects t={t} />
      <Stack t={t} />
      <Path t={t} />
      <Education t={t} />
      <Contact t={t} locale={locale} />
    </>
  );
}
