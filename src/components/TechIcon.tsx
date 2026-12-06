/**
 * Íconos del stack desde un sprite externo (public/stack-icons.svg, generado
 * con scripts/build-icons.mjs). Así los paths no inflan el HTML ni el payload
 * de React y el archivo queda en caché.
 */

// Se busca por prefijo del nombre tal como figura en el contenido.
const map: [string, string][] = [
  ["React Hook Form", "reacthookform"],
  ["React", "react"],
  ["Next.js", "nextdotjs"],
  ["TypeScript", "typescript"],
  ["Vite", "vite"],
  ["Tailwind", "tailwindcss"],
  ["Zod", "zod"],
  ["Node.js", "nodedotjs"],
  ["Express", "express"],
  ["FastAPI", "fastapi"],
  ["Django", "django"],
  ["Celery", "celery"],
  ["Redis", "redis"],
  ["JWT", "jsonwebtokens"],
  ["Socket.io", "socketdotio"],
  ["PostgreSQL", "postgresql"],
  ["MySQL", "mysql"],
  ["Prisma", "prisma"],
  ["SQLAlchemy", "sqlalchemy"],
  ["Docker", "docker"],
  ["VPS Linux", "ubuntu"],
  ["Linux VPS", "ubuntu"],
  ["Nginx", "nginx"],
  ["GitHub Actions", "githubactions"],
  ["GitHub Projects", "github"],
  ["GitFlow", "git"],
  ["Cloudflare", "cloudflare"],
  ["MinIO", "minio"],
  ["n8n", "n8n"],
  ["WhatsApp", "whatsapp"],
  ["Puppeteer", "puppeteer"],
  ["Vitest", "vitest"],
  ["Pytest", "pytest"],
  ["PyTorch", "pytorch"],
  ["Python", "python"],
];

export function TechIcon({ name, size = 15 }: { name: string; size?: number }) {
  const id = map.find(([k]) => name.startsWith(k))?.[1];
  if (!id) return null;
  return (
    <svg width={size} height={size} aria-hidden="true" focusable="false">
      <use href={`/stack-icons.svg#${id}`} />
    </svg>
  );
}
