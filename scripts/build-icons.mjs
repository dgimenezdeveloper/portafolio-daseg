// Genera public/stack-icons.svg (sprite) a partir de simple-icons.
// Uso: node scripts/build-icons.mjs  (re-ejecutar si cambia la lista)
import * as si from "simple-icons";
import { writeFileSync } from "node:fs";

const ids = [
  "react",
  "nextdotjs",
  "typescript",
  "vite",
  "tailwindcss",
  "zod",
  "reacthookform",
  "nodedotjs",
  "express",
  "fastapi",
  "django",
  "celery",
  "redis",
  "jsonwebtokens",
  "socketdotio",
  "postgresql",
  "mysql",
  "prisma",
  "sqlalchemy",
  "docker",
  "ubuntu",
  "nginx",
  "githubactions",
  "github",
  "git",
  "cloudflare",
  "minio",
  "n8n",
  "whatsapp",
  "puppeteer",
  "vitest",
  "pytest",
  "pytorch",
  "python",
];
const key = (id) => "si" + id[0].toUpperCase() + id.slice(1);
const symbols = ids
  .map((id) => {
    const icon = si[key(id)];
    if (!icon) throw new Error(`Falta el ícono ${id}`);
    return `<symbol id="${id}" viewBox="0 0 24 24"><path d="${icon.path}"/></symbol>`;
  })
  .join("");
writeFileSync(
  new URL("../public/stack-icons.svg", import.meta.url),
  `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor">${symbols}</svg>\n`,
);
console.log(`stack-icons.svg: ${ids.length} íconos`);
