"use client";

import { useEffect, useId, useState } from "react";
import { Link } from "@/i18n/navigation";
import { CloseIcon, MenuIcon } from "./Icons";

type Item = { hash: string; label: string };

export function MobileMenu({ items, openLabel, closeLabel }: { items: Item[]; openLabel: string; closeLabel: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={open ? closeLabel : openLabel}
        onClick={() => setOpen((v) => !v)}
        className="text-ink grid size-10 place-items-center rounded-md"
      >
        {open ? <CloseIcon /> : <MenuIcon />}
      </button>
      <nav
        id={id}
        hidden={!open}
        aria-label={openLabel}
        className="border-rule bg-paper absolute inset-x-0 top-full border-b"
      >
        <ul className="wrap flex flex-col py-2">
          {items.map((item) => (
            <li key={item.hash}>
              <Link
                href={{ pathname: "/", hash: item.hash }}
                onClick={() => setOpen(false)}
                className="border-rule block border-t py-3 text-lg font-medium first:border-t-0"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
