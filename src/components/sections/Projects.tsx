import { Link } from "@/i18n/navigation";
import type { Dict } from "@/content";
import { site } from "@/lib/site";
import { StatusMark } from "../Work";
import { ExternalIcon } from "../Icons";

export function Projects({ t }: { t: Dict }) {
  const projects = t.works.filter((w) => w.kind === "project");
  return (
    <section id="proyectos" aria-labelledby="proyectos-title" className="border-t border-rule py-20 lg:py-28">
      <div className="wrap">
        <h2 id="proyectos-title" className="h2">{t.projects.title}</h2>
        <p className="mt-4 max-w-2xl text-graphite">{t.projects.intro}</p>

        <ul className="mt-10 border-b border-rule">
          {projects.map((p) => (
            <li key={p.slug} className="border-t border-rule">
              <Link
                href={{ pathname: "/proyectos/[slug]", params: { slug: p.slug } }}
                className="group grid gap-x-8 gap-y-2 py-6 md:grid-cols-12 md:items-baseline"
              >
                <span className="md:col-span-4">
                  <span className="block text-xl font-semibold transition-colors group-hover:text-endpoint">{p.name}</span>
                  <span className="block text-graphite">{p.what}</span>
                </span>
                <span className="text-[0.95rem] text-graphite md:col-span-5">{p.stack.join(", ")}</span>
                <span className="flex items-center justify-between gap-4 md:col-span-3 md:justify-end">
                  <StatusMark status={p.status} label={t.status[p.status]} />
                  <span className="tabular text-sm text-graphite">{p.period}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <a href={site.folkode} target="_blank" rel="noopener noreferrer" className="link mt-8 inline-flex items-center gap-1.5">
          {t.projects.more}
          <ExternalIcon />
        </a>
      </div>
    </section>
  );
}
