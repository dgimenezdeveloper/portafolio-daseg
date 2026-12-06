// Orden: variable explícita > dominio de producción de Vercel > localhost.
const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || (vercelProd ? `https://${vercelProd}` : "http://localhost:3000");

export const site = {
  url: siteUrl.replace(/\/$/, ""),
  name: "Darío Giménez",
  fullName: "Darío Sebastián Giménez",
  email: "dgimenez.developer@gmail.com",
  // Número personal (trabajo propio fuera de Folkode). El de Folkode es otro y no va acá.
  whatsapp: "5491169695436",
  phone: "+54 9 11 6969-5436",
  linkedin: "https://www.linkedin.com/in/daseg",
  github: "https://github.com/dgimenezdeveloper",
  folkode: "https://www.folkode.com.ar",
  city: "Buenos Aires",
  country: "AR",
} as const;

export function whatsappLink(text: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
}

export const cvFiles = {
  es: "/cv/dario-gimenez-cv-es.pdf",
  en: "/cv/dario-gimenez-resume-en.pdf",
} as const;
