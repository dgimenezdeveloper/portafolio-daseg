import Image from "next/image";
import type { Shot } from "@/content/types";

/** Captura dentro de un marco de navegador. */
export function Frame({
  shot,
  label,
  sizes,
  priority,
  className = "",
  imgClassName = "h-auto w-full",
}: {
  shot: Shot;
  label: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}) {
  return (
    <div className={`frame ${className}`}>
      <div className="frame-bar" aria-hidden="true">
        <span className="frame-dots">
          <span />
          <span />
          <span />
        </span>
        <span className="frame-url">{label}</span>
        <span className="w-[2.05rem]" />
      </div>
      <Image
        src={shot.src}
        alt={shot.alt}
        width={shot.width}
        height={shot.height}
        sizes={sizes}
        priority={priority}
        className={imgClassName}
      />
    </div>
  );
}

export function frameLabel(work: { name: string; links?: { live?: string } }) {
  if (work.links?.live) {
    try {
      return new URL(work.links.live).hostname.replace(/^www\./, "");
    } catch {
      /* noop */
    }
  }
  return work.name;
}
