import { z } from "zod";

export const TOPICS = ["project", "hire", "other"] as const;

/** Claves de error: el texto se resuelve en el idioma del visitante. */
export type FieldErrorKey = "name" | "email" | "message" | "topic";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "name").max(80, "name"),
  email: z.string().trim().max(160, "email").pipe(z.email("email")),
  company: z.string().trim().max(120).optional().default(""),
  topic: z.enum(TOPICS, { error: "topic" }),
  message: z.string().trim().min(20, "message").max(4000, "message"),
});

export type ContactInput = z.infer<typeof contactSchema>;

/**
 * Primera barrera antispam, antes de Turnstile: campo trampa + tiempo mínimo de llenado.
 * Con Turnstile activo el formulario ya necesita JS, así que una marca de tiempo ausente
 * (bot que postea directo a la acción) también cuenta como bot.
 */
export const HONEYPOT_FIELD = "website";
export const MIN_FILL_MS = 2500;

export function isLikelyBot(
  honeypot: string | null,
  startedAt: number | null,
  now = Date.now(),
  requireTimestamp = false,
) {
  if (honeypot && honeypot.trim() !== "") return true;
  if (!startedAt || !Number.isFinite(startedAt)) return requireTimestamp;
  // Una marca en el futuro también da negativo: no la generó el formulario.
  return now - startedAt < MIN_FILL_MS;
}

/**
 * Spam de campañas masivas: traen un link para "darse de baja", algo que nadie que escribe
 * de verdad por un formulario de contacto incluye. Regla angosta a propósito para no perder
 * consultas reales.
 */
const UNSUBSCRIBE = /\b(unsubscribe|opt[\s-]?out|darse de baja|darte de baja|desuscrib)/i;
const URL_RE = /https?:\/\/|www\./i;

export function looksLikeBulkSpam(message: string) {
  return UNSUBSCRIBE.test(message) && URL_RE.test(message);
}
