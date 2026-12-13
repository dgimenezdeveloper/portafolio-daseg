import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { Dict } from "@/content";
import { site } from "@/lib/site";
import { StatusMark } from "../Work";
import { ExternalIcon } from "../Icons";
import { ProjectsHover } from "../ProjectsHover";
import { frameLabel } from "../Frame";

export function Projects({ t }: { t: Dict }) {
  const projects = t.works.filter((w) => w.kind === "project");
  const previews = projects.map((p) => (p.shots[0] ? { ...p.shots[0], label: frameLabel(p) } : null));

  return (
    <section id="proyectos" aria-labelledby="proyectos-title" className="border-t border-rule py-20 lg:py-28">
      <div className="wrap">
        <h2 id="proyectos-title" className="h2">{t.projects.title}</h2>
        <p className="mt-4 max-w-2xl text-graphite">{t.projects.intro}</p>

        <ProjectsHover previews={previews}>
          <ul className="mt-10 border-b border-rule">
            {projects.map((p, i) => (
              <li key={p.slug} className="border-t border-rule">
                <Link
                  href={{ pathname: "/proyectos/[slug]", params: { slug: p.slug } }}
                  data-preview={i}
                  className="group grid grid-cols-[4.5rem_1fr] gap-x-4 gap-y-2 py-6 transition-[padding] duration-300 md:grid-cols-12 md:items-center md:gap-x-8 md:py-8 md:hover:pl-4"
                >
                  {/* Miniatura fija solo en mobile/táctil */}
                  <span className="row-span-3 self-start md:hidden" aria-hidden="true">
                    {p.shots[0] ? (
                      <Image
                        src={p.shots[0].src}
                        alt=""
                        width={144}
                        height={96}
                        sizes="72px"
                        className="aspect-[3/2] w-[4.5rem] rounded-md border border-rule object-cover object-top"
                      />
                    ) : (
                      <span className="grid aspect-[3/2] w-[4.5rem] place-items-center rounded-md border border-rule bg-surface-2 text-lg font-bold text-graphite">
                        {p.name.slice(0, 1)}
                      </span>
                    )}
                  </span>
                  <span className="md:col-span-5">
                    <span className="font-display block text-2xl leading-tight transition-colors group-hover:text-endpoint sm:text-[1.75rem]">{p.name}</span>
                    <span className="mt-1 block text-graphite">{p.what}</span>
                  </span>
                  <span className="text-[0.95rem] text-graphite md:col-span-4">{p.stack.join(", ")}</span>
                  <span className="flex items-center justify-between gap-4 md:col-span-3 md:justify-end">
                    <StatusMark status={p.status} label={t.status[p.status]} />
                    <span className="tabular text-sm text-graphite">{p.period}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </ProjectsHover>

        <a href={site.folkode} target="_blank" rel="noopener noreferrer" className="link mt-8 inline-flex items-center gap-1.5">
          {t.projects.more}
          <ExternalIcon />
        </a>
      </div>
    </section>
  );
}
