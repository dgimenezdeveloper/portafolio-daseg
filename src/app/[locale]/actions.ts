"use server";

import { headers } from "next/headers";
import {
  contactSchema,
  HONEYPOT_FIELD,
  isLikelyBot,
  looksLikeBulkSpam,
  type FieldErrorKey,
} from "@/lib/contact/schema";
import { clientIp, contactLimiter } from "@/lib/contact/rate-limit";
import { sendContactEmail } from "@/lib/contact/email";
import { TURNSTILE_FIELD, turnstileEnabled, verifyTurnstile } from "@/lib/contact/turnstile";

export type ContactState =
  | { status: "idle" }
  | { status: "sent" }
  | {
      status: "error";
      reason: "fields" | "rate" | "captcha" | "generic";
      fields?: FieldErrorKey[];
      values?: Record<string, string>;
    };

export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const locale = String(formData.get("locale") ?? "es");
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    company: String(formData.get("company") ?? ""),
    topic: String(formData.get("topic") ?? ""),
    message: String(formData.get("message") ?? ""),
  };

  // Bots: respondemos "enviado" para no darles señal, pero no mandamos nada.
  const startedAt = Number(formData.get("startedAt"));
  const captcha = turnstileEnabled();
  if (isLikelyBot(formData.get(HONEYPOT_FIELD) as string | null, startedAt, Date.now(), captcha)) {
    return { status: "sent" };
  }

  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0]) as FieldErrorKey))];
    return { status: "error", reason: "fields", fields, values: raw };
  }

  const ip = clientIp(await headers());
  const limit = contactLimiter.check(ip);
  if (!limit.ok) return { status: "error", reason: "rate", values: raw };

  // Turnstile se valida acá, en el servidor: el widget del navegador solo no frena a un bot.
  const turnstile = await verifyTurnstile(formData.get(TURNSTILE_FIELD) as string | null, ip);
  if (!turnstile.ok) {
    console.warn("[contact] Turnstile rechazó el envío:", turnstile.reason);
    return { status: "error", reason: "captcha", values: raw };
  }

  // Campañas masivas que pasan las otras barreras: mismo trato que a los bots.
  if (looksLikeBulkSpam(parsed.data.message)) {
    console.warn("[contact] Descartado por parecer spam masivo.");
    return { status: "sent" };
  }

  const result = await sendContactEmail(parsed.data, locale);
  return result.ok ? { status: "sent" } : { status: "error", reason: "generic", values: raw };
}
