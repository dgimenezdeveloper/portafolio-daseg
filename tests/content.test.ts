import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { es } from "@/content/es";
import { en } from "@/content/en";

const dicts = { es, en };

describe("trabajos bajo NDA", () => {
  for (const [locale, dict] of Object.entries(dicts)) {
    const ndaWorks = dict.works.filter((w) => w.nda);

    it(`[${locale}] hay al menos un trabajo marcado con nda`, () => {
      // Si alguien borra el flag por error, los otros tests pasarían sin revisar nada.
      expect(ndaWorks.map((w) => w.slug)).toContain("plataforma-logistica");
    });

    for (const w of ndaWorks) {
      it(`[${locale}] ${w.slug} no tiene capturas`, () => {
        expect(w.shots).toEqual([]);
      });

      it(`[${locale}] ${w.slug} no tiene links`, () => {
        const links = Object.values(w.links ?? {}).filter(Boolean);
        expect(links).toEqual([]);
      });
    }
  }

  it("no existe la carpeta de capturas de plataforma-logistica", () => {
    expect(existsSync(path.resolve(import.meta.dirname, "../public/work/plataforma-logistica"))).toBe(false);
  });
});

describe("paridad de works entre idiomas", () => {
  it("los slugs son los mismos y en el mismo orden", () => {
    expect(en.works.map((w) => w.slug)).toEqual(es.works.map((w) => w.slug));
  });

  it("nda, estado y capturas coinciden en los dos idiomas", () => {
    for (const w of es.works) {
      const other = en.works.find((x) => x.slug === w.slug)!;
      expect({ slug: w.slug, nda: !!other.nda, status: other.status, shots: other.shots.map((s) => s.src) }).toEqual({
        slug: w.slug,
        nda: !!w.nda,
        status: w.status,
        shots: w.shots.map((s) => s.src),
      });
    }
  });

  it("toda captura y todo video referenciados existen en public/", () => {
    const missing = [...es.works, ...en.works]
      .flatMap((w) => [
        ...w.shots.map((s) => s.src),
        ...[w.promo, w.video].flatMap((v) => (v ? [v.src, v.poster] : [])),
      ])
      .filter((src) => !existsSync(path.resolve(import.meta.dirname, "../public", "." + src)));
    expect(missing).toEqual([]);
  });
});
