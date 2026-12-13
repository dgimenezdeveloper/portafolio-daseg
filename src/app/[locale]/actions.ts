"use server";

import { headers } from "next/headers";
import { contactSchema, HONEYPOT_FIELD, isLikelyBot, type FieldErrorKey } from "@/lib/contact/schema";
import { clientIp, contactLimiter } from "@/lib/contact/rate-limit";
import { sendContactEmail } from "@/lib/contact/email";

export type ContactState =
  | { status: "idle" }
  | { status: "sent" }
  | {
      status: "error";
      reason: "fields" | "rate" | "generic";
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
  if (isLikelyBot(formData.get(HONEYPOT_FIELD) as string | null, startedAt)) {
    return { status: "sent" };
  }

  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0]) as FieldErrorKey))];
    return { status: "error", reason: "fields", fields, values: raw };
  }

  const limit = contactLimiter.check(clientIp(await headers()));
  if (!limit.ok) return { status: "error", reason: "rate", values: raw };

  const result = await sendContactEmail(parsed.data, locale);
  return result.ok ? { status: "sent" } : { status: "error", reason: "generic", values: raw };
}
