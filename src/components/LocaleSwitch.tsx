"use client";

import { useParams } from "next/navigation";
import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

export function LocaleSwitch({ label, otherName }: { label: string; otherName: string }) {
  const locale = useLocale();
  const other = locale === "es" ? "en" : "es";
  const pathname = usePathname();
  const params = useParams();

  return (
    <Link
      // @ts-expect-error -- pathname y params vienen del ruteo tipado actual
      href={{ pathname, params }}
      locale={other}
      hrefLang={other}
      lang={other}
      title={`${label}: ${otherName}`}
      className="grid h-10 min-w-10 place-items-center rounded-md px-2 text-sm font-semibold text-graphite transition-colors hover:text-ink"
    >
      {other.toUpperCase()}
      <span className="sr-only"> ({otherName})</span>
    </Link>
  );
}
