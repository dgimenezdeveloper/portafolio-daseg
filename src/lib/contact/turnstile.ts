import "server-only";

/**
 * Validación de Cloudflare Turnstile del lado del servidor. El widget del cliente solo
 * entrega un token: sin esta verificación, un bot que postea directo a la Server Action
 * se lo saltea. Ver docs/antispam-turnstile.md para crear las claves.
 */
export const TURNSTILE_FIELD = "cf-turnstile-response";
export const TURNSTILE_ACTION = "contact";
const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/** Turnstile se exige solo si hay secret: así el PR se puede mergear antes de cargar las claves. */
export function turnstileEnabled() {
  return !!process.env.TURNSTILE_SECRET_KEY?.trim();
}

type SiteverifyResponse = { success: boolean; action?: string; hostname?: string; "error-codes"?: string[] };

export async function verifyTurnstile(
  token: string | null,
  ip: string,
  fetchImpl: typeof fetch = fetch,
): Promise<{ ok: boolean; reason?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return { ok: true, reason: "disabled" };
  // Los tokens válidos miden hasta 2048 caracteres.
  if (!token || token.length > 2048) return { ok: false, reason: "missing-token" };

  const body = new URLSearchParams({ secret, response: token });
  if (ip && ip !== "unknown") body.set("remoteip", ip);

  try {
    const res = await fetchImpl(VERIFY_URL, { method: "POST", body, signal: AbortSignal.timeout(10_000) });
    const data = (await res.json()) as SiteverifyResponse;
    if (!data.success) return { ok: false, reason: (data["error-codes"] ?? []).join(",") || "rejected" };
    // El token tiene que venir del widget de este formulario, no de otro uso de la misma clave.
    if (data.action && data.action !== TURNSTILE_ACTION) return { ok: false, reason: "wrong-action" };
    return { ok: true };
  } catch (err) {
    // Si Cloudflare no responde, no mandamos el mail: preferimos que la persona reintente o use WhatsApp.
    console.error("[contact] No se pudo validar Turnstile:", err instanceof Error ? err.message : err);
    return { ok: false, reason: "network" };
  }
}
