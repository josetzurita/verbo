import type { Locale, SpanishOnlySlug } from "./i18n";
import type { PhotoRef } from "./service-pages";

// One page per service, in both languages (/services/<slug>/ and /es/services/<slug>/). Name, description and
// deliverables come from Sanity (lib/services.ts); this file holds what only the page needs.
// Keep prices, timelines and results out unless the team confirms them.

/** A page of a public brand book, captured to public/. */
export type ManualPage = { src: string; label: string; alt: string };

export type ServiceDetail = {
  /** Search result title, without the " - Verbo" suffix. */
  metaTitle: string;
  metaDescription: string;
  /** Replaces the service name as the page title when people search for it another way. */
  title?: readonly [string, string];
  intro: string;
  /** One line per deliverable, by deliverable slug. */
  notes: Readonly<Record<string, string>>;
  gallery: { title: string; photos: readonly PhotoRef[] };
  questions: readonly { question: string; answer: string }[];
  /** Spanish-only pages on the same subject. */
  related?: readonly SpanishOnlySlug[];
};

export const SERVICE_DETAIL_SLUGS = [
  "research-and-benchmark",
  "strategic-north",
  "brand-architecture",
  "naming-and-identity",
  "brand-book",
  "website-design",
  "strategic-accompaniment",
] as const;
export type ServiceDetailSlug = (typeof SERVICE_DETAIL_SLUGS)[number];

export function hasServiceDetail(slug: string): slug is ServiceDetailSlug {
  return (SERVICE_DETAIL_SLUGS as readonly string[]).includes(slug);
}

export function serviceDetailPath(slug: string): string {
  return `/services/${slug}/`;
}

const RESEARCH_PHOTOS: readonly PhotoRef[] = ["altos-de-guayacanes:trio1", "autip:hero", "lienzo:hero", "berry-house:visible0", "cruise-on-land:plate", "albora:wide", "lukatto:wide", "altalba-del-camino:trio1"];
const NORTH_PHOTOS: readonly PhotoRef[] = ["lienzo:pair0", "altos-de-guayacanes:visible2", "autip:pair0", "albora:hero", "berry-house:hero", "altalba-del-camino:plate", "cruise-on-land:hero", "lukatto:hero"];
const ARCHITECTURE_PHOTOS: readonly PhotoRef[] = ["altos-de-guayacanes:wide", "altalba-del-camino:wide", "cruise-on-land:trio0", "lukatto:visible1", "albora:pair0", "autip:trio0", "berry-house:trio0", "lienzo:wide"];
const IDENTITY_PHOTOS: readonly PhotoRef[] = ["lukatto:plate", "autip:trio2", "albora:trio0", "altos-de-guayacanes:plate", "berry-house:trio1", "lienzo:pair1", "altalba-del-camino:trio2", "cruise-on-land:trio1"];
const BOOK_PHOTOS: readonly PhotoRef[] = ["autip:pair1", "berry-house:plate", "cruise-on-land:visible0", "lukatto:pair1"];
const WEB_PHOTOS: readonly PhotoRef[] = ["altos-de-guayacanes:pair1", "berry-house:wide", "lienzo:trio2", "berry-house:pair1", "autip:wide", "cruise-on-land:wide"];
const COUNSEL_PHOTOS: readonly PhotoRef[] = ["cruise-on-land:visible1", "autip:plate", "altos-de-guayacanes:trio0", "lukatto:trio0", "albora:hero", "lienzo:plate", "berry-house:visible2", "altalba-del-camino:hero"];

const en: Record<ServiceDetailSlug, ServiceDetail> = {
  "research-and-benchmark": {
    metaTitle: "Brand research and benchmark",
    metaDescription: "How Verbo studies a market before designing: positioning map, category review, reference study and opportunity brief.",
    intro: "Every category has a space nobody is using. We look for yours before we draw anything.",
    notes: {
      "positioning-map": "Where each competitor stands and what they promise, on one page. The empty areas become easy to see.",
      "category-review": "The words, colors and images your category repeats. Knowing them helps you decide what to keep and what to leave behind.",
      "reference-study": "Ideas from inside and outside your industry, chosen for what they solve and not only for how they look.",
      "opportunity-brief": "What we learned, turned into a clear starting point for strategy, naming and design.",
    },
    gallery: { title: "Brands that found their own space", photos: RESEARCH_PHOTOS },
    questions: [
      { question: "Can we skip this stage if we know our market well?", answer: "What you know is where we start. An outside look adds what is hard to see from within, like everything your category says in the same way." },
      { question: "Do you study brands outside our industry?", answer: "Yes. Your customers compare you with every brand they use, so the best reference is often in another category." },
      { question: "What do we have at the end?", answer: "A clear picture of the category and a brief that says where the opportunity is. Every later decision can be checked against it." },
    ],
  },
  "strategic-north": {
    metaTitle: "Brand strategy: purpose, belief and personality",
    metaDescription: "The strategic north puts the purpose, belief, differentials and personality of a company in writing, so every decision has a direction.",
    intro: "One clear idea that helps the whole company decide what to do, what to say and what to turn down.",
    notes: {
      purpose: "Why the company exists beyond what it sells, in words the team can repeat.",
      belief: "The conviction behind the business. It attracts people who see the world the same way.",
      differentials: "What you do in a way others can't easily copy, backed by facts from the business.",
      personality: "How the brand behaves and speaks, so it feels like the same person everywhere.",
    },
    gallery: { title: "Every one of these started with an idea", photos: NORTH_PHOTOS },
    questions: [
      { question: "Is this the same as a mission and a vision?", answer: "It is related, but it is made to be used. It should help someone on your team make a decision this week." },
      { question: "Who needs to take part?", answer: "The people who lead the business, and someone who talks to customers every day." },
      { question: "Can we do the strategy without changing our logo?", answer: "Yes. Sometimes the identity works and what is missing is clarity about what to say." },
    ],
    related: ["branding-estrategico"],
  },
  "brand-architecture": {
    metaTitle: "Brand architecture for companies with several brands",
    metaDescription: "Brand architecture organizes products, business lines and sub-brands so each one has a clear role and the portfolio can grow in order.",
    intro: "When a company grows, its brands start to compete with each other. We give each one a place and a role.",
    notes: {
      "portfolio-map": "Everything you have today on one page: companies, products, services and names.",
      hierarchy: "Which brand leads, which ones support it, and how visible that relationship should be.",
      roles: "What each brand is for and who it speaks to, so they stop overlapping.",
      "growth-rules": "How to name and place what comes next: a new product, a purchase or a new market.",
    },
    gallery: { title: "Systems made of many pieces", photos: ARCHITECTURE_PHOTOS },
    questions: [
      { question: "When does a company need brand architecture?", answer: "When customers don't understand how your products relate, when two of your brands chase the same customer, or when nobody knows what to call the next launch." },
      { question: "One brand for everything, or several?", answer: "It depends on your customers and on how different your businesses are. One brand concentrates the effort. Several give you room to speak to different people." },
      { question: "What happens to our brands after a merger or a purchase?", answer: "They can stay separate, join under one name or live side by side for a while. We look at what each one is worth to its customers before recommending a path." },
    ],
  },
  "naming-and-identity": {
    metaTitle: "Naming and brand identity",
    metaDescription: "We name brands and design their identity: name, logo, typography, color and tone, all from the same strategy.",
    intro: "The name is the first thing people learn about you. The identity makes sure they remember it.",
    notes: {
      name: "A name that carries the idea of the business and is easy to say, write and remember.",
      logo: "The sign people will recognize first, drawn to work from a phone icon to a building.",
      typography: "The letters your brand speaks with. They give it character even when the logo isn't there.",
      "color-and-tone": "A palette and a way of speaking that belong together and are recognizable at a glance.",
    },
    gallery: { title: "From a name to a whole world", photos: IDENTITY_PHOTOS },
    questions: [
      { question: "Can we keep our name and change the identity?", answer: "Yes. If the name is well known and still fits the business, it is worth keeping." },
      { question: "Do you check that the name can be used?", answer: "We review existing brands and domains while we choose. Legal registration is a separate process that is best handled with a trademark lawyer." },
      { question: "How do we choose between proposals?", answer: "Against the strategy. The question is which one says best what we agreed the brand should say." },
    ],
    related: ["naming", "identidad-visual"],
  },
  "brand-book": {
    metaTitle: "Brand book: what it includes, with a real example",
    metaDescription: "What a brand book includes and how it is used, with a real one you can open: the Altos de Guayacanes brand book by Verbo.",
    intro: "Everything a team needs to use the brand well, in one place that is always up to date.",
    notes: {
      "brand-book": "Strategy, logo, color, typography, photography and graphic elements, explained with examples.",
      applications: "The brand on real pieces: signs, stationery, packaging, social media and spaces.",
      "voice-and-tone": "How the brand speaks, with phrases to use and phrases to avoid.",
      "channel-rules": "What changes and what stays the same on each channel, so every piece feels like part of the same family.",
    },
    gallery: { title: "More brands with their own system", photos: BOOK_PHOTOS },
    questions: [
      { question: "What is the difference between a brand book and a logo manual?", answer: "A logo manual explains how to use the logo. A brand book also covers the strategy, the voice, the images and how everything works together." },
      { question: "Is it a PDF or a website?", answer: "It can be either. An online version, like the one on this page, is easier to share and keep up to date." },
      { question: "Who uses it?", answer: "Your marketing team, agencies, printers, architects and anyone who makes something in the name of the brand." },
    ],
  },
  "website-design": {
    metaTitle: "Website design for brands",
    metaDescription: "Website design that starts from the brand: sitemap, wireframes, interface design and a clean handoff to development.",
    intro: "For many people your website is the first meeting. We design it to feel like the rest of your brand.",
    notes: {
      sitemap: "The pages you need and the order that makes sense for the people who visit.",
      wireframes: "The structure of each page before the design, so the content is decided first.",
      "interface-design": "The brand on every screen, from a phone to a large monitor.",
      "build-handoff": "Organized files and clear notes, so development matches what was designed.",
    },
    gallery: { title: "Brands on screen", photos: WEB_PHOTOS },
    questions: [
      { question: "Can you design the site if our brand was made by someone else?", answer: "Yes. We start by reviewing the brand and tell you if something is missing for it to work well on screen." },
      { question: "Will our team be able to update it?", answer: "That is the idea. We plan the structure around the content you will really be able to keep current." },
      { question: "What do you need from us to begin?", answer: "Your brand files, the goals for the site and someone who can decide on the content." },
    ],
  },
  "strategic-accompaniment": {
    metaTitle: "Brand consulting and ongoing support",
    metaDescription: "Ongoing brand counseling for companies that want to keep growing with good judgment after the launch.",
    intro: "The launch is the beginning. We stay close for the decisions that come after it.",
    notes: {
      retainer: "A continuous relationship, so you don't start from zero with every new need.",
      counsel: "Someone to talk to before an important decision about the brand.",
      review: "We look at what is being published and produced, and help correct what drifts away from the brand.",
      partnership: "We work with your team and your other suppliers, all from the same idea.",
    },
    gallery: { title: "Brands that keep moving", photos: COUNSEL_PHOTOS },
    questions: [
      { question: "Does our brand have to be made by Verbo?", answer: "No. We can start by reviewing the brand you have and go from there." },
      { question: "What kind of decisions do you help with?", answer: "New products, campaigns, partnerships, spaces and any moment when the brand has to do something it hasn't done before." },
      { question: "Do you replace our marketing team?", answer: "No. We work beside it. Your team runs the day to day and we take care of the consistency of the brand." },
    ],
  },
};

const es: Record<ServiceDetailSlug, ServiceDetail> = {
  "research-and-benchmark": {
    metaTitle: "Investigación de marca y benchmark",
    metaDescription: "Cómo estudia Verbo un mercado antes de diseñar: mapa de posicionamiento, revisión de categoría, estudio de referentes y brief de oportunidad.",
    intro: "En toda categoría hay un espacio que nadie está usando. Buscamos el tuyo antes de dibujar.",
    notes: {
      "positioning-map": "Dónde está cada competidor y qué promete, en una sola página. Así se ven fácil los espacios libres.",
      "category-review": "Las palabras, los colores y las imágenes que tu categoría repite. Conocerlos ayuda a decidir qué conservar y qué dejar atrás.",
      "reference-study": "Ideas de dentro y fuera de tu industria, elegidas por lo que resuelven y no solo por cómo se ven.",
      "opportunity-brief": "Lo que aprendimos, convertido en un punto de partida claro para la estrategia, el nombre y el diseño.",
    },
    gallery: { title: "Marcas que encontraron su propio espacio", photos: RESEARCH_PHOTOS },
    questions: [
      { question: "¿Podemos saltarnos esta etapa si conocemos bien el mercado?", answer: "Lo que ya sabes es el punto de partida. Una mirada externa suma lo que cuesta ver desde adentro, como todo lo que tu categoría dice de la misma manera." },
      { question: "¿Estudian marcas de otras industrias?", answer: "Sí. Tus clientes te comparan con todas las marcas que usan, así que el mejor referente muchas veces está en otra categoría." },
      { question: "¿Qué tenemos al final?", answer: "Una imagen clara de la categoría y un brief que dice dónde está la oportunidad. Sirve para revisar cada decisión que viene después." },
    ],
  },
  "strategic-north": {
    metaTitle: "Norte estratégico: propósito, creencia y personalidad",
    metaDescription: "El norte estratégico pone por escrito el propósito, la creencia, los diferenciales y la personalidad de una empresa, para decidir con dirección.",
    intro: "Una idea clara que ayuda a toda la empresa a decidir qué hacer, qué decir y a qué decirle que no.",
    notes: {
      purpose: "Para qué existe la empresa más allá de lo que vende, en palabras que el equipo pueda repetir.",
      belief: "La convicción detrás del negocio. Atrae a quienes ven el mundo de la misma manera.",
      differentials: "Lo que haces de una forma difícil de copiar, sustentado con hechos del negocio.",
      personality: "Cómo se comporta y cómo habla la marca, para que se sienta como la misma persona en todas partes.",
    },
    gallery: { title: "Todas empezaron con una idea", photos: NORTH_PHOTOS },
    questions: [
      { question: "¿Es lo mismo que la misión y la visión?", answer: "Se parecen, pero el norte está hecho para usarse. Debería ayudar a alguien de tu equipo a tomar una decisión esta misma semana." },
      { question: "¿Cómo sabemos que el norte es el correcto?", answer: "Lo contrastamos con lo que la empresa ya hace y con lo que valoran sus clientes. Si el equipo se reconoce en él, vamos bien." },
      { question: "¿Cada cuánto se debe revisar?", answer: "Cuando cambia algo de fondo en el negocio: un mercado nuevo, otra generación al frente o una compra." },
    ],
    related: ["branding-estrategico"],
  },
  "brand-architecture": {
    metaTitle: "Arquitectura de marca para empresas con varias marcas",
    metaDescription: "Qué es la arquitectura de marca y cómo organiza productos, líneas de negocio y submarcas para que un grupo empresarial crezca con orden.",
    intro: "Cuando una empresa crece, sus marcas empiezan a competir entre sí. Le damos a cada una un lugar y un papel.",
    notes: {
      "portfolio-map": "Todo lo que tienes hoy en una sola página: empresas, productos, servicios y nombres.",
      hierarchy: "Qué marca lidera, cuáles la acompañan y qué tan visible debe ser esa relación.",
      roles: "Para qué sirve cada marca y a quién le habla, para que dejen de cruzarse.",
      "growth-rules": "Cómo nombrar y ubicar lo que viene: un producto nuevo, una compra o la entrada a otro mercado.",
    },
    gallery: { title: "Sistemas hechos de muchas piezas", photos: ARCHITECTURE_PHOTOS },
    questions: [
      { question: "¿Cuándo necesita una empresa arquitectura de marca?", answer: "Cuando los clientes no entienden cómo se relacionan tus productos, cuando dos de tus marcas buscan al mismo cliente o cuando nadie sabe cómo llamar al próximo lanzamiento." },
      { question: "¿Una sola marca para todo o varias?", answer: "Depende de tus clientes y de qué tan distintos son tus negocios. Una sola marca concentra el esfuerzo. Varias te permiten hablarles a públicos diferentes." },
      { question: "¿Qué pasa con las marcas en una fusión o una compra?", answer: "Pueden seguir separadas, unirse bajo un solo nombre o convivir por un tiempo. Antes de recomendar un camino revisamos cuánto vale cada una para sus clientes." },
    ],
  },
  "naming-and-identity": {
    metaTitle: "Naming e identidad de marca en un solo proceso",
    metaDescription: "Creamos el nombre y la identidad de una marca al mismo tiempo: nombre, logo, tipografía, color y tono, desde una misma estrategia.",
    intro: "El nombre es lo primero que la gente aprende de ti. La identidad hace que lo recuerde.",
    notes: {
      name: "Un nombre que lleva la idea del negocio y es fácil de decir, escribir y recordar.",
      logo: "El signo que la gente reconocerá primero, dibujado para funcionar en el ícono de un celular y en un edificio.",
      typography: "Las letras con las que habla tu marca. Le dan carácter incluso cuando el logo no aparece.",
      "color-and-tone": "Una paleta y una forma de hablar que van juntas y se reconocen de un vistazo.",
    },
    gallery: { title: "De un nombre a todo un mundo", photos: IDENTITY_PHOTOS },
    questions: [
      { question: "¿Por qué trabajar el nombre y la identidad juntos?", answer: "Porque se explican el uno al otro. Un nombre puede decir menos cuando la identidad dice más, y al revés." },
      { question: "¿Podemos conservar el nombre y cambiar solo la identidad?", answer: "Sí. Si el nombre es conocido y todavía le queda bien al negocio, vale la pena conservarlo." },
      { question: "¿Cómo elegimos entre las propuestas?", answer: "Con la estrategia en la mano. La pregunta es cuál dice mejor lo que acordamos que la marca debía decir." },
    ],
    related: ["naming", "identidad-visual"],
  },
  "brand-book": {
    metaTitle: "Manual de marca: qué es, qué incluye y un ejemplo real",
    metaDescription: "Qué es un manual de marca o brand book, qué debe incluir y un ejemplo real que puedes abrir: el de Altos de Guayacanes, hecho por Verbo.",
    title: ["Manual", "de marca"],
    intro: "Un manual de marca, o brand book, reúne todo lo que un equipo necesita para usar bien la marca, en un solo lugar y siempre al día.",
    notes: {
      "brand-book": "Estrategia, logo, color, tipografía, fotografía y elementos gráficos, explicados con ejemplos.",
      applications: "La marca en piezas reales: señales, papelería, empaques, redes y espacios.",
      "voice-and-tone": "Cómo habla la marca, con frases para usar y frases para evitar.",
      "channel-rules": "Qué cambia y qué se mantiene en cada canal, para que todas las piezas se sientan de la misma familia.",
    },
    gallery: { title: "Más marcas con su propio sistema", photos: BOOK_PHOTOS },
    questions: [
      { question: "¿Qué diferencia hay entre un manual de marca y un manual de logo?", answer: "El manual de logo explica cómo usar el logo. El manual de marca también cubre la estrategia, la voz, las imágenes y cómo funciona todo junto." },
      { question: "¿Es un PDF o un sitio web?", answer: "Puede ser cualquiera de los dos. Una versión en línea, como la de esta página, es más fácil de compartir y de mantener al día." },
      { question: "¿Quién lo usa?", answer: "Tu equipo de mercadeo, agencias, imprentas, arquitectos y cualquier persona que produzca algo a nombre de la marca." },
    ],
  },
  "website-design": {
    metaTitle: "Diseño web para marcas",
    metaDescription: "Diseño de páginas web que parte de la marca: mapa del sitio, wireframes, diseño de interfaz y entrega ordenada para desarrollo.",
    intro: "Para muchas personas tu sitio web es el primer encuentro. Lo diseñamos para que se sienta como el resto de tu marca.",
    notes: {
      sitemap: "Las páginas que necesitas, en el orden que tiene sentido para quien te visita.",
      wireframes: "La estructura de cada página antes del diseño, para decidir primero el contenido.",
      "interface-design": "La marca en cada pantalla, desde un celular hasta un monitor grande.",
      "build-handoff": "Archivos ordenados e indicaciones claras, para que el desarrollo quede como se diseñó.",
    },
    gallery: { title: "Marcas en pantalla", photos: WEB_PHOTOS },
    questions: [
      { question: "¿Pueden diseñar el sitio si otra agencia hizo la marca?", answer: "Sí. Empezamos por revisar la marca y te decimos si le falta algo para funcionar bien en pantalla." },
      { question: "¿Nuestro equipo podrá actualizarlo?", answer: "Esa es la idea. Planeamos la estructura alrededor del contenido que de verdad van a poder mantener al día." },
      { question: "¿Qué necesitan de nosotros para empezar?", answer: "Los archivos de la marca, los objetivos del sitio y una persona que pueda decidir sobre el contenido." },
    ],
  },
  "strategic-accompaniment": {
    metaTitle: "Acompañamiento estratégico y consultoría de marca",
    metaDescription: "Consultoría de marca continua para empresas que quieren seguir creciendo con criterio después del lanzamiento.",
    intro: "El lanzamiento es el comienzo. Nos quedamos cerca para las decisiones que vienen después.",
    notes: {
      retainer: "Una relación continua, para no empezar de cero con cada necesidad nueva.",
      counsel: "Alguien con quien hablar antes de una decisión importante sobre la marca.",
      review: "Miramos lo que se publica y se produce, y ayudamos a corregir lo que se aleja de la marca.",
      partnership: "Trabajamos con tu equipo y con tus otros proveedores, todos desde la misma idea.",
    },
    gallery: { title: "Marcas que siguen en movimiento", photos: COUNSEL_PHOTOS },
    questions: [
      { question: "¿La marca tiene que haberla hecho Verbo?", answer: "No. Podemos empezar por revisar la marca que tienes y seguir desde ahí." },
      { question: "¿En qué decisiones ayudan?", answer: "Productos nuevos, campañas, alianzas, espacios y cualquier momento en que la marca deba hacer algo que no ha hecho antes." },
      { question: "¿Reemplazan a nuestro equipo de mercadeo?", answer: "No. Trabajamos a su lado. Tu equipo lleva el día a día y nosotros cuidamos la coherencia de la marca." },
    ],
  },
};

export function getServiceDetail(slug: string, locale: Locale): ServiceDetail | undefined {
  return hasServiceDetail(slug) ? (locale === "es" ? es : en)[slug] : undefined;
}

export type ServiceDetailLabels = {
  deliverables: string;
  questions: string;
  others: string;
  related: string;
  manual: { title: string; body: string; cta: string; cursor: string };
};

export const serviceDetailLabels: Record<Locale, ServiceDetailLabels> = {
  en: {
    deliverables: "What you get",
    questions: "Questions",
    others: "Our other services",
    related: "Read more",
    manual: {
      title: "Open a real one",
      body: "This is the brand book we made for Altos de Guayacanes, a nature reserve near Cartagena. It is written in Spanish and anyone can open it.",
      cta: "See the brand book",
      cursor: "open",
    },
  },
  es: {
    deliverables: "Qué recibes",
    questions: "Preguntas",
    others: "Nuestros otros servicios",
    related: "Sigue leyendo",
    manual: {
      title: "Abre uno de verdad",
      body: "Este es el manual que hicimos para Altos de Guayacanes, una reserva natural cerca de Cartagena. Está en línea y cualquiera puede abrirlo.",
      cta: "Ver el manual de marca",
      cursor: "abrir",
    },
  },
};

/** The public brand book shown on the brand book page. It refuses to load inside another site, so we show captures. */
export const MANUAL_HREF = "https://live.standards.site/altosdeguayacanes";

const manualPages = [
  { file: "logo", es: "Logo", en: "Logo" },
  { file: "color", es: "Color", en: "Color" },
  { file: "senal", es: "Señalización", en: "Signage" },
  { file: "tipografia", es: "Tipografía", en: "Typography" },
  { file: "elementos", es: "Elementos gráficos", en: "Graphic elements" },
  { file: "valla", es: "Vallas", en: "Billboards" },
  { file: "iconos", es: "Íconos", en: "Icons" },
  { file: "banderas", es: "Banderas", en: "Flags" },
] as const;

export function getManualPages(locale: Locale): readonly ManualPage[] {
  return manualPages.map((page) => ({
    src: `/services/manual/${page.file}.webp`,
    label: page[locale],
    alt: locale === "es" ? `${page.es} en el manual de marca de Altos de Guayacanes` : `${page.en} in the Altos de Guayacanes brand book`,
  }));
}
