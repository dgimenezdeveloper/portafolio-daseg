export type WorkSlug =
  "el-arca-gym" | "plataforma-logistica" | "allmart" | "gymflow" | "margenx" | "pymio" | "luminova" | "eurosat-ai-lab";

export type WorkStatus = "production" | "ongoing" | "paused" | "delivered" | "product" | "research";

export interface Shot {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface WorkVideo {
  src: string;
  poster: string;
  width: number;
  height: number;
  caption: string;
}

export interface Work {
  slug: WorkSlug;
  kind: "client" | "project";
  name: string;
  /** Una línea: qué es. */
  what: string;
  /** Para quién y qué problema resuelve. */
  context: string;
  status: WorkStatus;
  role: string;
  built: string[];
  next?: string;
  stack: string[];
  shots: Shot[];
  /** Promo corta, arriba del caso. Mismo formato que video. */
  promo?: WorkVideo;
  /** Video alojado en public/work/<slug>/ (MP4 H.264 con faststart) y su portada. */
  video?: WorkVideo;
  links?: { live?: string; repo?: string; demo?: string };
  nda?: boolean;
  period: string;
}

export interface Dict {
  meta: { title: string; description: string; ogAlt: string };
  skip: string;
  nav: {
    services: string;
    cases: string;
    projects: string;
    stack: string;
    path: string;
    contact: string;
    menu: string;
    close: string;
    home: string;
    language: string;
    otherLocaleName: string;
    theme: { toLight: string; toDark: string };
  };
  hero: {
    intro: string;
    title: string;
    lede: string;
    cta: { contact: string; whatsapp: string; cv: string };
    facts: { label: string; value: string }[];
    photoAlt: string;
  };
  /** Franja debajo del hero con la promo de MargenX. */
  promo: { title: string; body: string; cta: string };
  demo: {
    badge: string;
    sample: string;
    intro: string;
    sliderLabel: string;
    sliderHint: string;
    cols: { recipe: string; cost: string; price: string; margin: string };
    recipes: [string, string, string];
    minMargin: string;
    unaffected: string;
    summary: string;
    logTitle: string;
    /** idle: línea inicial del log, antes de cualquier cambio de precio. */
    log: { idle: string; patch: string; recalc: string; below: string; alert: string; ok: string };
    alertLive: string;
    reset: string;
    viewCase: string;
  };
  services: {
    title: string;
    intro: string;
    items: { title: string; body: string; example: string }[];
    /** Para quién trabajo: las mismas tres ofertas que el perfil de LinkedIn. */
    audienceTitle: string;
    audiences: { title: string; body: string }[];
    processTitle: string;
    process: { title: string; body: string }[];
  };
  cases: { title: string; intro: string; nda: string; readMore: string };
  projects: { title: string; intro: string; more: string };
  status: Record<WorkStatus, string>;
  record: {
    client: string;
    status: string;
    role: string;
    period: string;
    stack: string;
    built: string;
    next: string;
    links: string;
    live: string;
    repo: string;
    demo: string;
    back: string;
    talk: string;
    ndaNote: string;
    diagramTitle: string;
    video: string;
  };
  stack: { title: string; intro: string; groups: { name: string; items: string[] }[] };
  path: {
    title: string;
    intro: string;
    steps: { period: string; place: string; role: string; body: string }[];
    closing: string;
  };
  education: {
    title: string;
    degrees: { name: string; place: string; detail: string }[];
    coursesTitle: string;
    courses: string[];
    languagesTitle: string;
    languages: string;
  };
  contact: {
    title: string;
    intro: string;
    form: {
      name: string;
      email: string;
      company: string;
      optional: string;
      topic: string;
      topics: { value: "project" | "hire" | "other"; label: string }[];
      message: string;
      messageHint: string;
      submit: string;
      sending: string;
      sent: string;
      sentBody: string;
      errorGeneric: string;
      errorRate: string;
      errorCaptcha: string;
      errorFields: string;
    };
    direct: string;
    whatsappText: string;
    whatsappCta: string;
    emailCta: string;
    cvTitle: string;
    cvEs: string;
    cvEn: string;
  };
  footer: { folkode: string; rights: string; folkodeMore: string };
  notFound: { title: string; body: string; back: string };
  validation: { name: string; email: string; message: string; topic: string };
  works: Work[];
}
