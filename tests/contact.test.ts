import { describe, expect, it } from "vitest";
import { contactSchema, isLikelyBot, MIN_FILL_MS } from "@/lib/contact/schema";
import { clientIp, createRateLimiter } from "@/lib/contact/rate-limit";
import { escapeHtml, renderEmail } from "@/lib/contact/email";

const valid = {
  name: "Ana Pérez",
  email: "ana@empresa.com",
  company: "",
  topic: "project",
  message: "Necesitamos un sistema de stock para dos sucursales.",
};

describe("contactSchema", () => {
  it("acepta un mensaje válido y recorta espacios", () => {
    const r = contactSchema.safeParse({ ...valid, name: "  Ana  " });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.name).toBe("Ana");
  });

  it("marca los campos inválidos con su clave", () => {
    const r = contactSchema.safeParse({ ...valid, name: "A", email: "no-es-email", message: "corto", topic: "x" });
    expect(r.success).toBe(false);
    if (!r.success) {
      const fields = new Set(r.error.issues.map((i) => i.path[0]));
      expect(fields).toEqual(new Set(["name", "email", "message", "topic"]));
    }
  });
});

describe("isLikelyBot", () => {
  const now = 1_000_000;
  it("detecta el honeypot completado", () => {
    expect(isLikelyBot("http://spam", now - 60_000, now)).toBe(true);
  });
  it("detecta envíos demasiado rápidos", () => {
    expect(isLikelyBot("", now - (MIN_FILL_MS - 1), now)).toBe(true);
  });
  it("deja pasar a una persona", () => {
    expect(isLikelyBot("", now - 30_000, now)).toBe(false);
  });
  it("sin JS (sin marca de tiempo) depende solo del honeypot", () => {
    expect(isLikelyBot("", null, now)).toBe(false);
  });
});

describe("rate limit", () => {
  it("bloquea después del límite y libera al pasar la ventana", () => {
    const rl = createRateLimiter({ limit: 2, windowMs: 1000 });
    expect(rl.check("ip", 0).ok).toBe(true);
    expect(rl.check("ip", 10).ok).toBe(true);
    expect(rl.check("ip", 20).ok).toBe(false);
    expect(rl.check("otra-ip", 20).ok).toBe(true);
    expect(rl.check("ip", 1001).ok).toBe(true);
  });

  it("toma la IP de X-Real-IP (Nginx) antes que X-Forwarded-For", () => {
    const h = new Headers({ "x-real-ip": "1.1.1.1", "x-forwarded-for": "2.2.2.2, 3.3.3.3" });
    expect(clientIp(h)).toBe("1.1.1.1");
    expect(clientIp(new Headers({ "x-forwarded-for": "2.2.2.2, 3.3.3.3" }))).toBe("2.2.2.2");
  });
});

describe("email", () => {
  it("escapa HTML del visitante", () => {
    expect(escapeHtml(`<img src=x onerror="alert(1)">`)).toBe("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
    const { html } = renderEmail(
      { ...valid, topic: "project", message: "<script>alert(1)</script> hola, quiero un sistema" },
      "es",
    );
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });
});
