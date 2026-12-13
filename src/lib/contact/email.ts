import "server-only";
import { Resend } from "resend";
import type { ContactInput } from "./schema";

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const topicLabel: Record<ContactInput["topic"], string> = {
  project: "Proyecto para su empresa",
  hire: "Contratación / sumarse a un equipo",
  other: "Otra consulta",
};

export function renderEmail(data: ContactInput, locale: string) {
  const rows: [string, string][] = [
    ["Nombre", data.name],
    ["Email", data.email],
    ["Empresa", data.company || "—"],
    ["Busca", topicLabel[data.topic]],
    ["Idioma del sitio", locale.toUpperCase()],
  ];
  const html = `<div style="font-family:system-ui,sans-serif;max-width:600px;color:#14202b">
<h2 style="margin:0 0 16px">Nuevo mensaje desde el portfolio</h2>
<table style="border-collapse:collapse;width:100%">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#5b6670;border-top:1px solid #d5dbd6;width:140px">${k}</td><td style="padding:6px 0;border-top:1px solid #d5dbd6">${escapeHtml(v)}</td></tr>`,
    )
    .join("")}</table>
<p style="white-space:pre-wrap;line-height:1.6;border-left:3px solid #c2185b;padding-left:12px;margin-top:20px">${escapeHtml(data.message)}</p>
</div>`;
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${data.message}`;
  return { html, text, subject: `Portfolio: ${data.name} (${topicLabel[data.topic]})` };
}

export async function sendContactEmail(data: ContactInput, locale: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL ?? "dgimenez.developer@gmail.com";
  const from = process.env.CONTACT_FROM_EMAIL ?? "Portfolio <onboarding@resend.dev>";
  const { html, text, subject } = renderEmail(data, locale);

  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[contact] RESEND_API_KEY vacío: el mail no se envía en desarrollo.\n", text);
      return { ok: true as const };
    }
    console.error("[contact] Falta RESEND_API_KEY en producción.");
    return { ok: false as const };
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({ from, to: [to], replyTo: data.email, subject, html, text });
  if (error) {
    console.error("[contact] Error de Resend:", error.name, error.message);
    return { ok: false as const };
  }
  return { ok: true as const };
}
