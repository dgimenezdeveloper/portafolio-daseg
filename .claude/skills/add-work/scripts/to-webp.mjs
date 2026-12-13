// Convierte capturas a WebP de hasta 1600 px de ancho para public/work/<slug>/.
// Opcionalmente recorta y/o difumina zonas con datos personales ANTES de convertir.
//
// Uso:
//   node .claude/skills/add-work/scripts/to-webp.mjs <slug> <entrada> [--name nombre] \
//     [--crop x,y,ancho,alto] [--blur x,y,ancho,alto]... [--preview]
//
// Coordenadas en píxeles de la imagen ORIGINAL. --blur se puede repetir.
// --preview escribe en el scratchpad (o /tmp) en lugar de public/, para revisar antes.
// Imprime el objeto Shot (src, width, height) listo para pegar en es.ts / en.ts.
import sharp from "sharp";
import { mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import os from "node:os";

const MAX_WIDTH = 1600;
const FORBIDDEN = new Set(["plataforma-logistica"]); // NDA: nunca capturas

const args = process.argv.slice(2);
const [slug, input] = args;
if (!slug || !input) {
  console.error("Uso: to-webp.mjs <slug> <entrada> [--name n] [--crop x,y,w,h] [--blur x,y,w,h]... [--preview]");
  process.exit(1);
}
if (FORBIDDEN.has(slug)) {
  console.error(`"${slug}" está bajo NDA: no se generan capturas.`);
  process.exit(2);
}
if (!existsSync(input)) {
  console.error(`No existe ${input}`);
  process.exit(1);
}

const opt = (flag) => {
  const i = args.indexOf(flag);
  return i === -1 ? undefined : args[i + 1];
};
const rect = (s) => {
  const [left, top, width, height] = s.split(",").map(Number);
  if ([left, top, width, height].some((n) => !Number.isFinite(n) || n < 0))
    throw new Error(`Rectángulo inválido: ${s}`);
  return { left, top, width, height };
};
const blurs = args.flatMap((a, i) => (a === "--blur" ? [rect(args[i + 1])] : []));
const crop = opt("--crop") && rect(opt("--crop"));
const preview = args.includes("--preview");
const name = (opt("--name") ?? path.basename(input, path.extname(input))).toLowerCase().replace(/[^a-z0-9-]+/g, "-");

// 1. Difuminar sobre la imagen original (las coordenadas que ve el humano).
let buf = await sharp(input).rotate().png().toBuffer();
if (blurs.length) {
  const overlays = await Promise.all(
    blurs.map(async (r) => ({
      input: await sharp(buf)
        .extract(r)
        .blur(Math.max(12, Math.round(Math.min(r.width, r.height) / 4)))
        .toBuffer(),
      left: r.left,
      top: r.top,
    })),
  );
  buf = await sharp(buf).composite(overlays).png().toBuffer();
}

// 2. Recortar, achicar y convertir. sharp descarta EXIF/metadatos por defecto.
let img = sharp(buf);
if (crop) img = img.extract(crop);
img = img.resize({ width: MAX_WIDTH, withoutEnlargement: true }).webp({ quality: 80, effort: 6 });

const outDir = preview
  ? path.join(process.env.CLAUDE_SCRATCHPAD ?? os.tmpdir(), "add-work-preview", slug)
  : path.resolve("public/work", slug);
mkdirSync(outDir, { recursive: true });
const out = path.join(outDir, `${name}.webp`);
const info = await img.toFile(out);

console.log(`${preview ? "PREVIEW" : "OK"} ${out} (${(info.size / 1024).toFixed(0)} KB)`);
console.log(JSON.stringify({ src: `/work/${slug}/${name}.webp`, alt: "", width: info.width, height: info.height }));
