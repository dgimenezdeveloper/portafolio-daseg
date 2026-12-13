import type { Dict, Work } from "@/content";
import { ExternalIcon } from "./Icons";

export function StatusMark({ status, label }: { status: Work["status"]; label: string }) {
  const live = status === "production";
  return (
    <span className="inline-flex items-center gap-2 text-sm">
      <span
        aria-hidden="true"
        className={`size-2 rounded-full ${live ? "bg-ok" : status === "ongoing" ? "bg-endpoint" : "bg-graphite"}`}
      />
      {label}
    </span>
  );
}

export function WorkLinks({ work, t }: { work: Work; t: Dict["record"] }) {
  const links = [
    work.links?.live && { href: work.links.live, label: t.live },
    work.links?.demo && { href: work.links.demo, label: t.demo },
    work.links?.repo && { href: work.links.repo, label: t.repo },
  ].filter(Boolean) as { href: string; label: string }[];
  if (!links.length) return null;
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1">
      {links.map((l) => (
        <li key={l.href}>
          <a href={l.href} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1">
            {l.label}
            <ExternalIcon />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Ficha del trabajo, al estilo de un registro de lote. */
export function WorkRecord({
  work,
  t,
  status,
  compact = false,
}: {
  work: Work;
  t: Dict["record"];
  status: string;
  compact?: boolean;
}) {
  return (
    <dl className="record">
      <dt>{t.status}</dt>
      <dd>
        <StatusMark status={work.status} label={status} />
      </dd>
      <dt>{t.role}</dt>
      <dd>{work.role}</dd>
      {!compact && (
        <>
          <dt>{t.period}</dt>
          <dd className="tabular">{work.period}</dd>
        </>
      )}
      <dt>{t.stack}</dt>
      <dd>{work.stack.join(", ")}</dd>
      {!compact && work.links && (
        <>
          <dt>{t.links}</dt>
          <dd>
            <WorkLinks work={work} t={t} />
          </dd>
        </>
      )}
    </dl>
  );
}
