import Script from "next/script";

/**
 * Umami Cloud: sin cookies ni datos personales, no requiere banner.
 * Solo se carga si NEXT_PUBLIC_UMAMI_WEBSITE_ID está definido.
 * Los botones clave llevan data-umami-event para medir conversiones.
 */
export function Analytics() {
  const id = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
  if (!id) return null;
  const src = process.env.NEXT_PUBLIC_UMAMI_SRC ?? "https://cloud.umami.is/script.js";
  const domains = process.env.NEXT_PUBLIC_UMAMI_DOMAINS;
  return (
    <Script
      src={src}
      data-website-id={id}
      {...(domains ? { "data-domains": domains } : {})}
      strategy="lazyOnload"
    />
  );
}
