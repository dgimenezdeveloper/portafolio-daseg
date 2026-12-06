import { getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getDict } from "@/content";
import type { Locale } from "@/i18n/routing";

export default async function NotFound() {
  const t = getDict((await getLocale()) as Locale);
  return (
    <section className="wrap py-28">
      <h1 className="display max-w-[16ch]">{t.notFound.title}</h1>
      <p className="lede mt-5">{t.notFound.body}</p>
      <Link href="/" className="btn btn-primary mt-8">
        {t.notFound.back}
      </Link>
    </section>
  );
}
