import type { Dict } from "@/content";
import { Link } from "@/i18n/navigation";
import { WorkVideoPlayer } from "@/components/WorkVideoPlayer";

/** Franja debajo del hero: la promo de 1 minuto de MargenX. */
export function Promo({ t }: { t: Dict }) {
  const video = t.works.find((w) => w.slug === "margenx")?.promo;
  if (!video) return null;
  return (
    <section aria-labelledby="promo-title" className="border-rule border-t py-16 lg:py-20">
      <div className="wrap grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
        <div className="lg:col-span-4">
          <h2 id="promo-title" className="h2">
            {t.promo.title}
          </h2>
          <p className="text-graphite mt-4">{t.promo.body}</p>
          <Link
            href={{ pathname: "/proyectos/[slug]", params: { slug: "margenx" } }}
            className="link mt-6 inline-flex font-medium"
          >
            {t.promo.cta}
          </Link>
        </div>
        <WorkVideoPlayer video={{ ...video, caption: "" }} className="lg:col-span-8" />
      </div>
    </section>
  );
}
