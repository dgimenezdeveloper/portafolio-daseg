"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

/** API mínima de Turnstile que usamos (render explícito para que funcione con la navegación de Next). */
type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

/**
 * Widget de Cloudflare Turnstile. Agrega dentro del formulario el campo oculto
 * `cf-turnstile-response`, que la Server Action valida con Cloudflare.
 * Cambiar `resetKey` (por ejemplo, el estado del formulario) pide un token nuevo:
 * cada token sirve una sola vez.
 */
export function Turnstile({ siteKey, locale, resetKey }: { siteKey: string; locale: string; resetKey?: unknown }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<string | null>(null);
  const [ready, setReady] = useState(() => typeof window !== "undefined" && !!window.turnstile);

  useEffect(() => {
    if (!ready || !boxRef.current || !window.turnstile) return;
    const id = window.turnstile.render(boxRef.current, {
      sitekey: siteKey,
      action: "contact",
      language: locale,
      theme: "auto",
      size: "flexible",
    });
    widgetRef.current = id;
    return () => {
      window.turnstile?.remove(id);
      widgetRef.current = null;
    };
  }, [ready, siteKey, locale]);

  const lastResetKey = useRef(resetKey);
  useEffect(() => {
    if (lastResetKey.current === resetKey) return;
    lastResetKey.current = resetKey;
    if (widgetRef.current) window.turnstile?.reset(widgetRef.current);
  }, [resetKey]);

  return (
    <>
      <Script src={SCRIPT_SRC} strategy="afterInteractive" onReady={() => setReady(true)} />
      <div ref={boxRef} className="min-h-[65px]" />
    </>
  );
}
