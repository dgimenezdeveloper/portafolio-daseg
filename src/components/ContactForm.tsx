"use client";

import { useActionState, useEffect, useRef } from "react";
import { sendContact, type ContactState } from "@/app/[locale]/actions";
import type { Dict } from "@/content";
import { HONEYPOT_FIELD } from "@/lib/contact/schema";
import { Turnstile } from "./Turnstile";

// Clave pública de Turnstile (se incrusta en el build). Sin ella no se muestra el widget.
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

const fieldClass =
  "mt-1.5 block w-full rounded-md border border-rule bg-surface px-3.5 py-2.5 text-ink placeholder:text-graphite/70 aria-[invalid=true]:border-alert";

export function ContactForm({
  t,
  validation,
  locale,
}: {
  t: Dict["contact"]["form"];
  validation: Dict["validation"];
  locale: string;
}) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContact, { status: "idle" });
  const startedRef = useRef<HTMLInputElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  // Marca cuándo empezó a completarse (antispam por tiempo mínimo).
  useEffect(() => {
    if (startedRef.current && !startedRef.current.value) startedRef.current.value = String(Date.now());
  });
  useEffect(() => {
    if (state.status !== "idle") statusRef.current?.focus();
  }, [state]);

  if (state.status === "sent") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="frame p-8 sm:p-10">
        <svg className="check-draw text-ok" width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden="true">
          <circle cx="28" cy="28" r="25" stroke="currentColor" strokeWidth="2.5" />
          <path
            d="m17 29 7.5 7.5L39 21"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <p className="h3 mt-5">{t.sent}</p>
        <p className="text-graphite mt-2">{t.sentBody}</p>
      </div>
    );
  }

  const err = state.status === "error" ? state : null;
  const invalid = (f: keyof Dict["validation"]) => !!err?.fields?.includes(f);
  const v = err?.values ?? {};

  return (
    <form action={action} noValidate className="grid gap-5">
      <input type="hidden" name="locale" value={locale} />
      <input ref={startedRef} type="hidden" name="startedAt" defaultValue="" />
      {/* Trampa para bots: oculta para personas y lectores de pantalla. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {err && (
        <div
          ref={statusRef}
          tabIndex={-1}
          role="alert"
          className="border-alert bg-alert-wash rounded-md border px-4 py-3"
        >
          {err.reason === "fields"
            ? t.errorFields
            : err.reason === "rate"
              ? t.errorRate
              : err.reason === "captcha"
                ? t.errorCaptcha
                : t.errorGeneric}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className="font-medium">
            {t.name}
          </label>
          <input
            id="cf-name"
            name="name"
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            defaultValue={v.name}
            aria-invalid={invalid("name")}
            aria-describedby={invalid("name") ? "cf-name-err" : undefined}
            className={fieldClass}
          />
          {invalid("name") && (
            <p id="cf-name-err" className="text-alert mt-1 text-sm">
              {validation.name}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="cf-email" className="font-medium">
            {t.email}
          </label>
          <input
            id="cf-email"
            name="email"
            type="email"
            required
            maxLength={160}
            autoComplete="email"
            defaultValue={v.email}
            aria-invalid={invalid("email")}
            aria-describedby={invalid("email") ? "cf-email-err" : undefined}
            className={fieldClass}
          />
          {invalid("email") && (
            <p id="cf-email-err" className="text-alert mt-1 text-sm">
              {validation.email}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="cf-company" className="font-medium">
          {t.company} <span className="text-graphite font-normal">({t.optional})</span>
        </label>
        <input
          id="cf-company"
          name="company"
          maxLength={120}
          autoComplete="organization"
          defaultValue={v.company}
          className={fieldClass}
        />
      </div>

      <fieldset aria-describedby={invalid("topic") ? "cf-topic-err" : undefined}>
        <legend className="font-medium">{t.topic}</legend>
        <div className="mt-2 grid gap-2">
          {t.topics.map((tp, i) => (
            <label
              key={tp.value}
              className="border-rule bg-surface has-[:checked]:border-endpoint flex cursor-pointer items-center gap-3 rounded-md border px-3.5 py-2.5"
            >
              <input
                type="radio"
                name="topic"
                value={tp.value}
                required
                defaultChecked={v.topic ? v.topic === tp.value : i === 0}
                className="size-4 accent-[var(--endpoint)]"
              />
              {tp.label}
            </label>
          ))}
        </div>
        {invalid("topic") && (
          <p id="cf-topic-err" className="text-alert mt-1 text-sm">
            {validation.topic}
          </p>
        )}
      </fieldset>

      <div>
        <label htmlFor="cf-message" className="font-medium">
          {t.message}
        </label>
        <p id="cf-message-hint" className="text-graphite text-sm">
          {t.messageHint}
        </p>
        <textarea
          id="cf-message"
          name="message"
          required
          minLength={20}
          maxLength={4000}
          rows={6}
          defaultValue={v.message}
          aria-invalid={invalid("message")}
          aria-describedby={invalid("message") ? "cf-message-hint cf-message-err" : "cf-message-hint"}
          className={fieldClass}
        />
        {invalid("message") && (
          <p id="cf-message-err" className="text-alert mt-1 text-sm">
            {validation.message}
          </p>
        )}
      </div>

      {TURNSTILE_SITE_KEY && <Turnstile siteKey={TURNSTILE_SITE_KEY} locale={locale} resetKey={state} />}

      <div>
        <button
          type="submit"
          disabled={pending}
          className="btn btn-primary disabled:opacity-70"
          data-umami-event="contact-submit"
        >
          {pending ? t.sending : t.submit}
        </button>
      </div>
    </form>
  );
}
