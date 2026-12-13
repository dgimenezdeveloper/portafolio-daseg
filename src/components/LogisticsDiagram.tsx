/** Arquitectura genérica del proyecto bajo NDA: sin datos del cliente. */
export function LogisticsDiagram({ locale, title }: { locale: "es" | "en"; title: string }) {
  const l =
    locale === "es"
      ? {
          users: "Equipo del cliente",
          web: "Aplicación web",
          api: "API Node.js",
          db: "PostgreSQL",
          files: "Archivos (S3)",
          host: "Contenedores Docker",
        }
      : {
          users: "Client's team",
          web: "Web app",
          api: "Node.js API",
          db: "PostgreSQL",
          files: "Files (S3)",
          host: "Docker containers",
        };

  const box = "fill-surface stroke-rule";
  return (
    <figure className="border-rule bg-paper rounded-xl border p-4 sm:p-6">
      <svg viewBox="0 0 520 250" role="img" aria-labelledby="logi-title" className="text-ink h-auto w-full">
        <title id="logi-title">{`${title}: ${l.users} → ${l.web} → ${l.api} → ${l.db}, ${l.files}`}</title>
        <defs>
          <marker id="arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0 8 4 0 8Z" className="fill-graphite" />
          </marker>
        </defs>
        <rect x="190" y="12" width="318" height="226" rx="10" className="stroke-rule fill-none" strokeDasharray="5 5" />
        <text x="202" y="32" className="fill-graphite" fontSize="12">
          {l.host}
        </text>

        <rect x="12" y="98" width="130" height="54" rx="8" className={box} />
        <text x="77" y="130" textAnchor="middle" fontSize="13" className="fill-current">
          {l.users}
        </text>

        <rect x="208" y="98" width="120" height="54" rx="8" className={box} />
        <text x="268" y="130" textAnchor="middle" fontSize="13" className="fill-current">
          {l.web}
        </text>

        <rect x="362" y="98" width="130" height="54" rx="8" className="fill-endpoint-wash stroke-endpoint" />
        <text x="427" y="130" textAnchor="middle" fontSize="13" fontWeight="600" className="fill-current">
          {l.api}
        </text>

        <rect x="362" y="176" width="130" height="46" rx="8" className={box} />
        <text x="427" y="204" textAnchor="middle" fontSize="13" className="fill-current">
          {l.db}
        </text>

        <rect x="362" y="44" width="130" height="40" rx="8" className={box} />
        <text x="427" y="69" textAnchor="middle" fontSize="13" className="fill-current">
          {l.files}
        </text>

        <g className="stroke-graphite" strokeWidth="1.5" fill="none" markerEnd="url(#arr)">
          <path d="M142 125h62" />
          <path d="M328 125h30" />
          <path d="M427 152v20" />
          <path d="M427 98v-10" />
        </g>
      </svg>
    </figure>
  );
}
