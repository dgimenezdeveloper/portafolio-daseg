import type { Dict } from "@/content";
import { site } from "@/lib/site";
import { LogoMark } from "./Logo";

export function Footer({ t }: { t: Dict }) {
  return (
    <footer className="border-rule text-graphite border-t py-10 text-[0.95rem]">
      <div className="wrap flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2.5">
          <LogoMark size={22} className="text-ink" />
          <span>
            © {new Date().getFullYear()} {t.footer.rights}
          </span>
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          <li>
            <a href={site.folkode} target="_blank" rel="noopener noreferrer" className="link">
              {t.footer.folkode}
            </a>
          </li>
          <li>
            <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="link">
              LinkedIn
            </a>
          </li>
          <li>
            <a href={site.github} target="_blank" rel="noopener noreferrer" className="link">
              GitHub
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
