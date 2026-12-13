import { Link } from "@/i18n/navigation";
import type { Dict } from "@/content";
import { LogoMark } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { LocaleSwitch } from "./LocaleSwitch";
import { MobileMenu } from "./MobileMenu";
import { HeaderBar } from "./HeaderBar";

export function Header({ t }: { t: Dict }) {
  const items = [
    { hash: "servicios", label: t.nav.services },
    { hash: "clientes", label: t.nav.cases },
    { hash: "proyectos", label: t.nav.projects },
    { hash: "stack", label: t.nav.stack },
    { hash: "trayectoria", label: t.nav.path },
    { hash: "contacto", label: t.nav.contact },
  ];

  return (
    <HeaderBar>
      <div className="bar wrap relative flex h-16 items-center justify-between gap-4">
        <Link href="/" className="group flex items-center gap-2.5 font-semibold">
          <LogoMark size={28} className="text-endpoint transition-transform duration-300 group-hover:-rotate-6" />
          <span>Darío Giménez</span>
        </Link>

        <nav aria-label={t.nav.home === "Inicio" ? "Principal" : "Main"} className="hidden lg:block">
          <ul className="text-graphite flex items-center gap-7 text-[0.95rem]">
            {items.map((item) => (
              <li key={item.hash}>
                <Link
                  href={{ pathname: "/", hash: item.hash }}
                  data-section={item.hash}
                  className="nav-link hover:text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <LocaleSwitch label={t.nav.language} otherName={t.nav.otherLocaleName} />
          <ThemeToggle toLight={t.nav.theme.toLight} toDark={t.nav.theme.toDark} />
          <MobileMenu items={items} openLabel={t.nav.menu} closeLabel={t.nav.close} />
        </div>
      </div>
    </HeaderBar>
  );
}
