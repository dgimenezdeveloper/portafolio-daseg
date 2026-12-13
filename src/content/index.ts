import type { Locale } from "@/i18n/routing";
import type { Dict, WorkSlug } from "./types";
import { es } from "./es";
import { en } from "./en";

const dicts: Record<Locale, Dict> = { es, en };

export function getDict(locale: Locale): Dict {
  return dicts[locale] ?? es;
}

export function getWork(locale: Locale, slug: string) {
  return getDict(locale).works.find((w) => w.slug === (slug as WorkSlug));
}

export const workSlugs = es.works.map((w) => w.slug);

export type { Dict, Work, WorkSlug } from "./types";
