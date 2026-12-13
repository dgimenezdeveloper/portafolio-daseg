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

/** Antispam sin captchas: campo trampa + tiempo mínimo de llenado. */
export const HONEYPOT_FIELD = "website";
export const MIN_FILL_MS = 2500;

export function isLikelyBot(honeypot: string | null, startedAt: number | null, now = Date.now()) {
  if (honeypot && honeypot.trim() !== "") return true;
  // Sin JS no hay marca de tiempo: dependemos solo del honeypot.
  if (!startedAt || !Number.isFinite(startedAt)) return false;
  return now - startedAt < MIN_FILL_MS;
}
