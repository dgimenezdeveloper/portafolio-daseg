import { afterEach, describe, expect, it, vi } from "vitest";
import { contactSchema, isLikelyBot, looksLikeBulkSpam, MIN_FILL_MS } from "@/lib/contact/schema";
import { turnstileEnabled, verifyTurnstile } from "@/lib/contact/turnstile";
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
  it("con Turnstile activo, sin marca de tiempo es bot", () => {
    expect(isLikelyBot("", null, now, true)).toBe(true);
    expect(isLikelyBot("", NaN, now, true)).toBe(true);
  });
  it("una marca de tiempo en el futuro es bot", () => {
    expect(isLikelyBot("", now + 60_000, now)).toBe(true);
  });
});

describe("looksLikeBulkSpam", () => {
  it("descarta campañas con link para darse de baja", () => {
    const spam =
      "Hi, is your site paying a lot for ads? Plans start at $49. If you're not interested, unsubscribe here: https://ejemplo.test/unsubscribe.php?d=x";
    expect(looksLikeBulkSpam(spam)).toBe(true);
    expect(looksLikeBulkSpam("Si no te interesa, podés darte de baja en www.ejemplo.test")).toBe(true);
  });
  it("deja pasar consultas reales, aunque tengan links", () => {
    expect(looksLikeBulkSpam("Hola, quiero un sistema como el de https://ejemplo.test para mi negocio.")).toBe(false);
    expect(looksLikeBulkSpam("Necesito que los clientes puedan darse de baja del newsletter en mi web.")).toBe(false);
  });
});

describe("verifyTurnstile", () => {
  afterEach(() => vi.unstubAllEnvs());
  const reply = (data: unknown) => vi.fn(async () => new Response(JSON.stringify(data))) as unknown as typeof fetch;

  it("sin secret queda desactivado y no llama a Cloudflare", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    const f = reply({ success: true });
    expect(turnstileEnabled()).toBe(false);
    expect((await verifyTurnstile(null, "1.1.1.1", f)).ok).toBe(true);
    expect(f).not.toHaveBeenCalled();
  });

  it("con secret exige token y lo valida en el servidor", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secreto");
    expect(turnstileEnabled()).toBe(true);
    expect((await verifyTurnstile(null, "1.1.1.1", reply({ success: true }))).ok).toBe(false);

    const ok = reply({ success: true, action: "contact" });
    expect((await verifyTurnstile("token", "1.1.1.1", ok)).ok).toBe(true);
    const [, init] = (ok as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit];
    const sent = init.body as URLSearchParams;
    expect(sent.get("secret")).toBe("secreto");
    expect(sent.get("response")).toBe("token");
    expect(sent.get("remoteip")).toBe("1.1.1.1");
  });

  it("rechaza tokens inválidos, de otra acción o si Cloudflare no responde", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secreto");
    const bad = await verifyTurnstile("t", "x", reply({ success: false, "error-codes": ["invalid-input-response"] }));
    expect(bad).toEqual({ ok: false, reason: "invalid-input-response" });
    expect((await verifyTurnstile("t", "x", reply({ success: true, action: "otra" }))).ok).toBe(false);
    const down = vi.fn(async () => {
      throw new Error("timeout");
    }) as unknown as typeof fetch;
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await verifyTurnstile("t", "x", down)).ok).toBe(false);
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
