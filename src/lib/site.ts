export const site = {
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  name: "Darío Giménez",
  fullName: "Darío Sebastián Giménez",
  email: "dgimenez.developer@gmail.com",
  // WhatsApp principal (el que más usa). El otro número figura en los CVs.
  whatsapp: "5491169695436",
  phoneCv: "+54 9 11 6219-3426",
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
