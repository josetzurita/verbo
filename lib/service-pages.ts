import { SPANISH_ONLY_SLUGS, type SpanishOnlySlug } from "./i18n";

// Spanish-only service pages, each written for one search (Keyword Planner, Colombia, December 2026).
// Colombia and Bogotá must stay different pages: no shared paragraphs or questions, or Google reads them as
// doorway pages. Keep prices, timelines and results out unless the team confirms them.

/** A project photo from Sanity: "<case slug>:<slot>". Resolved in components/pages/service-page.tsx. */
export type PhotoRef = `${string}:${PhotoSlot}`;
export type PhotoSlot = "hero" | "wide" | "plate" | "trio0" | "trio1" | "trio2" | "pair0" | "pair1" | "visible0" | "visible1" | "visible2" | "visible3";

/** `label` is drawn inside the circle, one entry per line. */
export type StrategyCircle = { label: readonly string[]; title: string; body: string };

export type ServicePageContent = {
  slug: SpanishOnlySlug;
  /** Search result title, without the " - Verbo" suffix. */
  title: string;
  description: string;
  h1: string;
  serviceType: string;
  areaServed: { type: "City" | "Country"; name: string };
  intro: readonly string[];
  about: { title: string; paragraphs: readonly string[]; listTitle?: string; list?: readonly string[] };
  /** Service slugs from Sanity, in page order. A note replaces the general description with one for this page. */
  services: { title: string; slugs: readonly string[]; notes: Readonly<Record<string, string>> };
  steps?: { title: string; items: readonly { title: string; body: string }[] };
  work?: { title: string; intro?: string; items: readonly { caseSlug: string; body: string; photo: PhotoRef }[] };
  /** One brand shown piece by piece (components/service-identity-view.tsx). A piece without a photo is the palette. */
  identity?: {
    hero: PhotoRef;
    assembly: {
      title: string;
      body: string;
      caseSlug: string;
      caseLabel: string;
      pieces: readonly { label: string; photo?: PhotoRef }[];
    };
  };
  /** Hero photo, and where a project's brand is used (components/service-real-estate-view.tsx). */
  realEstate?: { hero: PhotoRef; uses: readonly { label: string; photo: PhotoRef }[] };
  /** Layout of the Colombia page (components/service-colombia-view.tsx). */
  colombia?: {
    hero: readonly PhotoRef[];
    situations: { title: string; items: readonly { title: string; body: string; caseSlug: string; photo: PhotoRef }[] };
    servicePhotos: Readonly<Record<string, PhotoRef>>;
  };
  /** Layout of the strategy page (components/service-strategy-view.tsx): three circles that explain a brand. */
  strategy?: {
    circles: readonly [StrategyCircle, StrategyCircle, StrategyCircle];
    center: StrategyCircle;
    /** Before and after lines, read from each case study in Sanity (`shift.pairs[pair]`). */
    changes: { title: string; items: readonly { caseSlug: string; pair: number; photo: PhotoRef }[] };
  };
  questions: { title: string; items: readonly { question: string; answer: string }[] };
  relatedTitle: string;
};

const COLOMBIA = { type: "Country", name: "Colombia" } as const;

const pages: Record<SpanishOnlySlug, Omit<ServicePageContent, "slug">> = {
  "branding-estrategico": {
    title: "Branding estratégico: qué es y cómo funciona",
    description:
      "Qué es el branding estratégico, cómo se construye y qué cambia en una empresa. Una explicación visual, con casos reales de marcas en Colombia y la región.",
    h1: "Branding estratégico",
    serviceType: "Branding estratégico",
    areaServed: COLOMBIA,
    intro: [
      "El branding estratégico decide qué va a representar tu empresa antes de diseñar cómo se ve. Así el nombre, la identidad y la voz parten de una misma idea.",
    ],
    about: { title: "Cómo se construye una marca", paragraphs: [] },
    strategy: {
      circles: [
        {
          label: ["Lo que", "eres"],
          title: "Lo que eres",
          body: "Tu historia, tu forma de trabajar y lo que haces mejor. Lo encontramos conversando con las personas que hacen la empresa.",
        },
        {
          label: ["Lo que tus", "clientes", "valoran"],
          title: "Lo que tus clientes valoran",
          body: "Lo que buscan, lo que les preocupa y la razón por la que eligen. A veces es distinto de lo que la empresa cree que vende.",
        },
        {
          label: ["Lo que", "nadie más", "dice"],
          title: "Lo que nadie más dice",
          body: "Miramos cómo habla tu categoría, qué repiten todos y qué espacio queda libre.",
        },
      ],
      center: {
        label: ["Tu marca"],
        title: "Donde se cruzan está tu marca",
        body: "Ese punto se convierte en el norte estratégico: propósito, creencia, diferenciales y personalidad. Es la base para decidir todo lo demás.",
      },
      changes: {
        title: "Qué cambia cuando hay estrategia",
        items: [
          { caseSlug: "lienzo", pair: 2, photo: "lienzo:pair1" },
          { caseSlug: "altos-de-guayacanes", pair: 1, photo: "altos-de-guayacanes:visible0" },
          { caseSlug: "berry-house", pair: 1, photo: "berry-house:trio1" },
          { caseSlug: "autip", pair: 0, photo: "autip:pair1" },
        ],
      },
    },
    services: {
      title: "Todo mira hacia el mismo lugar",
      slugs: ["strategic-north", "brand-architecture", "naming-and-identity", "website-design", "strategic-accompaniment"],
      notes: {
        "strategic-north": "La idea central, por escrito. Sirve para decir que sí y también para decir que no.",
        "brand-architecture": "Qué papel tiene cada producto, línea o submarca, y cómo se relacionan entre sí.",
        "naming-and-identity": "Un nombre y una imagen que expresan la estrategia, en lugar de seguir una tendencia.",
        "website-design": "La primera visita cuenta la misma historia que tu equipo cuenta en persona.",
        "strategic-accompaniment": "Un criterio constante para las decisiones que aparecen después del lanzamiento.",
      },
    },
    questions: {
      title: "Preguntas sobre branding estratégico",
      items: [
        {
          question: "¿En qué se diferencia de un proyecto de diseño?",
          answer:
            "Un proyecto de diseño empieza por la forma. El branding estratégico empieza por las decisiones de negocio que esa forma debe comunicar, y el diseño llega después con un criterio claro.",
        },
        {
          question: "¿Se puede hacer la estrategia sin cambiar el logo?",
          answer:
            "Sí. A veces la identidad funciona y lo que falta es claridad sobre qué decir y a quién. La estrategia muestra qué conviene conservar.",
        },
        {
          question: "¿Quién debe participar de nuestro lado?",
          answer:
            "Quienes toman las decisiones del negocio y alguien que hable con los clientes todos los días. Con ellos la estrategia parte de lo que pasa de verdad en la empresa.",
        },
        {
          question: "¿Sirve para una empresa que apenas empieza?",
          answer:
            "Sí, y es un buen momento. Es más fácil tomar estas decisiones antes de imprimir, publicar y contratar que corregirlas después.",
        },
      ],
    },
    relatedTitle: "Sigue con",
  },

  "branding-colombia": {
    title: "Branding en Colombia para empresas que quieren crecer",
    description:
      "Qué incluye un proyecto de branding, cuándo lo necesita tu empresa y cómo elegir con quién hacerlo. Verbo, consultora de marca para empresas en Colombia.",
    h1: "Branding en Colombia",
    serviceType: "Branding",
    areaServed: COLOMBIA,
    intro: [
      "Verbo es una consultora boutique de branding. Ayudamos a empresas colombianas a definir qué las hace distintas y a convertirlo en un nombre, una identidad y una forma de hablar.",
      "Trabajamos con marcas nuevas y con empresas que ya crecieron más que su marca.",
    ],
    about: {
      title: "Qué es el branding y qué cambia en una empresa",
      paragraphs: [
        "El branding es el trabajo de decidir qué representa una empresa y lograr que se note en todo lo que hace. El logo es la parte más visible, pero antes hay decisiones de negocio: a quién le hablas, qué prometes y por qué alguien debería elegirte.",
        "Cuando esas decisiones están claras, el equipo comercial explica mejor lo que vende, las piezas dejan de contradecirse y cada lanzamiento parte de algo que ya existe.",
      ],
    },
    services: {
      title: "Qué incluye un proyecto de branding",
      slugs: ["research-and-benchmark", "strategic-north", "brand-architecture", "naming-and-identity", "brand-book", "website-design"],
      notes: {
        "research-and-benchmark":
          "Estudiamos tu mercado, tu audiencia y tu competencia para saber qué se repite en la categoría y dónde hay espacio.",
        "strategic-north":
          "Dejamos por escrito el propósito, la creencia, los diferenciales y la personalidad que van a guiar el resto del trabajo.",
        "brand-architecture":
          "Ordenamos productos, líneas y submarcas para que cada una tenga un papel claro y el portafolio pueda crecer.",
        "naming-and-identity":
          "Creamos el nombre, si hace falta, y la identidad que lo hace reconocible: logo, tipografía, color y tono.",
        "brand-book":
          "Reunimos las reglas y los ejemplos que tu equipo y tus proveedores necesitan para usar bien la marca.",
        "website-design":
          "Llevamos la marca al sitio web, con una estructura pensada para lo que tus clientes llegan a buscar.",
      },
    },
    steps: {
      title: "De la primera conversación a la marca en uso",
      items: [
        { title: "Entender", body: "Conocemos el negocio, a las personas que lo hacen y a quienes le compran." },
        { title: "Decidir", body: "Definimos la estrategia contigo. Es la base para evaluar todo lo que viene después." },
        { title: "Crear", body: "Damos forma al nombre, la identidad y la voz a partir de esas decisiones." },
        { title: "Entregar", body: "Dejamos la marca documentada y aplicada para que otros puedan usarla." },
      ],
    },
    colombia: {
      hero: ["berry-house:pair0", "autip:hero", "lukatto:trio2", "albora:trio1", "lienzo:trio1", "altos-de-guayacanes:trio0", "cruise-on-land:trio0", "altalba-del-camino:hero"],
      situations: {
        title: "¿En qué momento está tu empresa?",
        items: [
          {
            title: "Vas a lanzar algo nuevo",
            body: "Autip empezó desde cero, con la estrategia, el nombre y la identidad de una plataforma para el cuidado del carro.",
            caseSlug: "autip",
            photo: "autip:hero",
          },
          {
            title: "Te comparan solo por precio",
            body: "Lukatto es una marca premium de helados y fruta. Su identidad y su voz explican por qué es distinta.",
            caseSlug: "lukatto",
            photo: "lukatto:hero",
          },
          {
            title: "Tu mejor oferta pasa desapercibida",
            body: "Turismo Al Vuelo tenía 40 años de experiencia. Lienzo le dio a su oferta más exclusiva un nombre y un mundo propios.",
            caseSlug: "lienzo",
            photo: "lienzo:pair1",
          },
          {
            title: "Vas a entrar a otro país",
            body: "El rebranding de Berry House lleva la misma historia a cuatro países de América Latina.",
            caseSlug: "berry-house",
            photo: "berry-house:trio1",
          },
          {
            title: "Tu proyecto nace de un lugar",
            body: "Altos de Guayacanes es la marca de una reserva natural cerca de Cartagena, construida sobre la pertenencia.",
            caseSlug: "altos-de-guayacanes",
            photo: "altos-de-guayacanes:hero",
          },
        ],
      },
      servicePhotos: {
        "research-and-benchmark": "berry-house:trio0",
        "strategic-north": "autip:trio0",
        "brand-architecture": "cruise-on-land:trio0",
        "naming-and-identity": "lukatto:pair0",
        "brand-book": "albora:wide",
        "website-design": "altos-de-guayacanes:pair1",
      },
    },
    questions: {
      title: "Preguntas sobre branding",
      items: [
        {
          question: "¿Cuál es la diferencia entre branding y diseño de logo?",
          answer:
            "El logo es una pieza. El branding define la estrategia, el nombre, la identidad completa y las reglas de uso. Un logo puede salir de un proyecto de branding, pero por sí solo no responde qué hace distinta a tu empresa.",
        },
        {
          question: "¿Cuánto cuesta un proyecto de branding en Colombia?",
          answer:
            "Depende del alcance: crear una marca desde cero con nombre, identidad y sitio web es un trabajo distinto a actualizar una identidad que ya funciona. Primero entendemos qué necesitas y después te enviamos una propuesta con el alcance definido.",
        },
        {
          question: "¿Trabajan con empresas fuera de Bogotá?",
          answer:
            "Sí. Nuestra sede está en Bogotá y nuestro portafolio incluye marcas para Cartagena, para Punta Cana y para varios países de América Latina.",
        },
        {
          question: "¿Cómo elijo una agencia de branding?",
          answer:
            "Mira si sus casos explican el problema y las decisiones, además de mostrar imágenes. Pregunta quién va a trabajar en tu proyecto, qué vas a recibir al final y cómo se toman las decisiones durante el proceso.",
        },
        {
          question: "¿Necesito cambiar el nombre de mi empresa?",
          answer:
            "Muchas veces no. Si el nombre es claro, se recuerda y todavía representa el negocio, conviene conservarlo y trabajar en la estrategia y la identidad.",
        },
      ],
    },
    relatedTitle: "También puede interesarte",
  },

  "branding-bogota": {
    title: "Consultora de marca y branding en Bogotá",
    description:
      "Consultoría de marca en Bogotá con un equipo pequeño que trabaja con pocas marcas a la vez, desde la estrategia hasta la identidad y el sitio web.",
    h1: "Branding en Bogotá",
    serviceType: "Consultoría de marca",
    areaServed: { type: "City", name: "Bogotá" },
    intro: [
      "Somos una consultora de marca con sede en Bogotá. Aceptamos pocas marcas a la vez para que quienes piensan la estrategia sigan presentes hasta la última pieza.",
    ],
    about: {
      title: "Una consultora pequeña, por decisión",
      paragraphs: [
        "En Bogotá puedes contratar desde un diseñador independiente hasta una agencia grande de publicidad. Verbo está en un punto distinto: hacemos consultoría de marca y también la diseñamos, con dirección creativa, diseño gráfico y diseño web en el mismo equipo.",
        "Hablas con las personas que hacen el trabajo. Eso acorta las vueltas y ayuda a que lo que se acordó al inicio llegue completo al resultado.",
      ],
      listTitle: "Trabajamos bien con",
      list: [
        "Fundadores que quieren participar en las decisiones",
        "Empresas familiares que están cambiando de etapa",
        "Constructoras y proyectos que necesitan una marca antes de salir a ventas",
        "Equipos de mercadeo que necesitan una base clara para trabajar",
      ],
    },
    services: {
      title: "Servicios de consultoría de marca",
      slugs: ["research-and-benchmark", "strategic-north", "brand-architecture", "naming-and-identity", "website-design", "strategic-accompaniment"],
      notes: {
        "research-and-benchmark":
          "Para tomar decisiones con información: qué valoran tus clientes, qué dice tu competencia y dónde hay espacio para ti.",
        "brand-architecture":
          "Para empresas con varias marcas, productos o proyectos que necesitan entenderse como un conjunto.",
        "strategic-north":
          "Para cuando el negocio está claro en la cabeza de sus fundadores, pero cada persona del equipo lo cuenta a su manera.",
        "naming-and-identity":
          "Para empresas que arrancan, o que necesitan verse a la altura de lo que ya son.",
        "website-design":
          "Para que la primera visita a tu sitio se sienta como la misma empresa que conocen tus clientes.",
        "strategic-accompaniment":
          "Para seguir con un criterio externo cuando la marca ya está en la calle y aparecen decisiones nuevas.",
      },
    },
    steps: {
      title: "Cómo es trabajar con nosotros",
      items: [
        { title: "Una conversación", body: "Nos cuentas en qué está tu empresa y qué quieres que cambie. Si no somos el equipo indicado, te lo decimos." },
        { title: "Una propuesta clara", body: "Recibes el alcance, las etapas y los entregables por escrito antes de empezar." },
        { title: "Trabajo por etapas", body: "Revisamos cada etapa contigo antes de pasar a la siguiente, así no hay sorpresas al final." },
        { title: "Una marca lista para usar", body: "Entregamos archivos, reglas y aplicaciones, y resolvemos las dudas de quienes van a usarla." },
      ],
    },
    work: {
      title: "Trabajo seleccionado",
      items: [
        { caseSlug: "albora", photo: "albora:hero", body: "Una marca residencial en Bogotá que habla del lujo desde la calma y la naturaleza." },
        { caseSlug: "lienzo", photo: "lienzo:plate", body: "La marca de viajes de lujo de Turismo Al Vuelo, con 40 años de experiencia detrás." },
        { caseSlug: "autip", photo: "autip:hero", body: "Una plataforma que acompaña a los dueños de carro en Colombia." },
      ],
    },
    questions: {
      title: "Antes de escribirnos",
      items: [
        {
          question: "¿Verbo es una agencia o una consultora?",
          answer:
            "Nos definimos como consultora porque empezamos por el negocio y la estrategia. También hacemos el trabajo de una agencia de branding: identidad, brand book y sitio web salen del mismo equipo.",
        },
        {
          question: "¿Qué incluye una consultoría de marca?",
          answer:
            "Empieza por entender el negocio, a sus clientes y a su competencia. Con eso definimos qué lugar debe ocupar la marca y cómo habla. Después, según lo que necesites, seguimos con la arquitectura, el nombre, la identidad o el sitio web.",
        },
        {
          question: "¿Con quién voy a trabajar?",
          answer:
            "Con Juliana, fundadora y directora, y con el equipo de diseño que participa en tu proyecto. Puedes conocer a las personas en la página de inicio.",
        },
        {
          question: "¿Hacen campañas de publicidad o manejo de redes?",
          answer:
            "Nuestro trabajo es la marca: estrategia, nombre, identidad, lineamientos y sitio web. Con esa base, tu agencia de publicidad o tu equipo de redes puede trabajar con más claridad.",
        },
        {
          question: "¿Qué debo tener listo para la primera conversación?",
          answer:
            "Solo una idea de lo que quieres resolver. Si ya tienes una marca, ayuda ver cómo la usas hoy: sitio web, presentaciones, empaques o redes.",
        },
      ],
    },
    relatedTitle: "Sigue explorando",
  },

  "identidad-visual": {
    title: "Diseño de marca e identidad visual",
    description:
      "Diseño de marca e identidad visual para empresas: logo, tipografía, color, aplicaciones y brand book, a partir de una estrategia clara.",
    h1: "Diseño de marca e identidad visual",
    serviceType: "Diseño de identidad visual",
    areaServed: COLOMBIA,
    intro: [
      "Diseñamos identidades visuales completas: el logo y todo lo que lo rodea, para que tu empresa se reconozca en un empaque, una presentación o una pantalla.",
    ],
    about: {
      title: "Qué es la identidad visual de una marca",
      paragraphs: [
        "La identidad visual es el conjunto de elementos que hacen reconocible a una marca: logo, colores, tipografía, fotografía, composición y la manera de combinarlos.",
        "El diseño de marca es el proceso para llegar ahí. Empieza por entender qué debe transmitir la empresa y termina con un sistema que otras personas pueden aplicar sin tener que adivinar.",
      ],
    },
    services: {
      title: "Qué diseñamos",
      slugs: ["strategic-north", "naming-and-identity", "brand-book", "website-design"],
      notes: {
        "strategic-north":
          "Antes de dibujar, acordamos la personalidad de la marca. Así las propuestas se evalúan con un criterio compartido y no solo por gusto.",
        "naming-and-identity":
          "Diseñamos el logo, la tipografía, el color y el tono como un solo sistema. Si todavía no tienes nombre, también lo creamos.",
        "brand-book":
          "Mostramos cómo se usa la identidad en cada canal, con ejemplos, para que se mantenga cuando la aplique otra persona.",
        "website-design":
          "Traducimos la identidad a pantalla: componentes, jerarquía y movimiento que se sienten parte de la misma marca.",
      },
    },
    steps: {
      title: "Cómo diseñamos una identidad",
      items: [
        { title: "Revisar", body: "Miramos la marca actual, la categoría y los lugares donde la identidad tiene que funcionar." },
        { title: "Definir", body: "Acordamos qué debe comunicar y qué debe evitar, antes de abrir el diseño." },
        { title: "Diseñar", body: "Desarrollamos el sistema y lo probamos en piezas reales, además del logo." },
        { title: "Documentar", body: "Preparamos los archivos finales y el brand book para tu equipo y tus proveedores." },
      ],
    },
    work: {
      title: "Otra marca pide otro sistema",
      intro: "Cada identidad sale de su propia estrategia, por eso no se parecen entre sí.",
      items: [
        { caseSlug: "berry-house", photo: "berry-house:plate", body: "Una sola historia para cuatro países, con frutas ilustradas y color intenso." },
        { caseSlug: "lienzo", photo: "lienzo:wide", body: "Un logo dibujado a mano, trazos expresivos y verde bosque para una marca de viajes." },
      ],
    },
    identity: {
      hero: "berry-house:hero",
      assembly: {
        title: "Una marca, pieza por pieza",
        body: "Lukatto, helados y fruta. Cada pieza funciona sola y se reconoce mejor junto a las demás.",
        caseSlug: "lukatto",
        caseLabel: "Ver el caso Lukatto",
        pieces: [
          { label: "Logo", photo: "lukatto:trio1" },
          { label: "Color" },
          { label: "Recursos gráficos", photo: "lukatto:wide" },
          { label: "Tipografía", photo: "lukatto:hero" },
          { label: "Empaque", photo: "lukatto:trio2" },
          { label: "Producto", photo: "lukatto:trio0" },
        ],
      },
    },
    questions: {
      title: "Preguntas sobre identidad visual",
      items: [
        {
          question: "¿Identidad visual e identidad corporativa son lo mismo?",
          answer:
            "Se usan como sinónimos, pero no son iguales. La identidad visual es lo que se ve. La identidad corporativa es más amplia: incluye también los valores, la cultura y la forma de comunicarse de la empresa.",
        },
        {
          question: "¿Pueden diseñar solo el logo?",
          answer:
            "Preferimos trabajar la identidad completa. Un logo suelto deja sin resolver el color, la tipografía y las piezas del día a día, que son las que más ven tus clientes.",
        },
        {
          question: "¿Se puede actualizar una identidad sin empezar de cero?",
          answer:
            "Sí. Revisamos qué reconocen tus clientes y qué ya no funciona. A veces basta con ajustar el sistema; otras veces el cambio de la empresa pide un rebranding.",
        },
        {
          question: "¿Qué es un brand book o manual de marca?",
          answer:
            "Es el documento que explica cómo usar la marca: logo, color, tipografía, voz, aplicaciones y errores que conviene evitar. Lo usan tu equipo, los diseñadores externos y los proveedores.",
        },
      ],
    },
    relatedTitle: "Otros servicios",
  },

  naming: {
    title: "Naming: nombres para marcas y empresas",
    description:
      "Creamos nombres para empresas, productos y proyectos. Conoce qué es el naming, cómo es el proceso y qué hace que un nombre funcione.",
    h1: "Naming",
    serviceType: "Naming",
    areaServed: COLOMBIA,
    intro: [
      "Creamos nombres para empresas, productos y proyectos. Partimos de lo que la marca debe significar y llegamos a un nombre que se pueda decir, recordar y hacer crecer.",
    ],
    about: {
      title: "Qué es el naming",
      paragraphs: [
        "El naming es el proceso de crear el nombre de una marca. Combina estrategia, lenguaje y verificación: una lista de palabras bonitas no sirve si nadie las recuerda o si otra empresa ya las usa.",
        "El nombre es lo primero que alguien repite cuando te recomienda. También es una de las decisiones más difíciles de cambiar después, por eso vale la pena tomarla con criterio.",
      ],
      listTitle: "Un buen nombre",
      list: [
        "Se pronuncia y se escribe sin explicaciones",
        "Dice algo de la marca, aunque no la describa",
        "Se distingue de los demás en su categoría",
        "Deja espacio para nuevos productos o ciudades",
        "Tiene posibilidades reales de registro y dominio",
      ],
    },
    services: {
      title: "El nombre y lo que lo sostiene",
      slugs: ["research-and-benchmark", "strategic-north", "brand-architecture", "naming-and-identity"],
      notes: {
        "research-and-benchmark":
          "Revisamos cómo se llaman las demás marcas de la categoría para no sonar como una más.",
        "strategic-north":
          "Definimos la idea que el nombre tiene que llevar. Sin ella, elegir se vuelve cuestión de gustos.",
        "brand-architecture":
          "Si tienes varias líneas o productos, acordamos cómo se nombran entre sí antes de crear uno nuevo.",
        "naming-and-identity":
          "Creamos el nombre y le damos forma visual, para que los dos cuenten la misma historia.",
      },
    },
    steps: {
      title: "Cómo creamos un nombre",
      items: [
        { title: "Encontrar la idea", body: "Acordamos qué debe evocar el nombre, a quién le habla y qué caminos evitar." },
        { title: "Explorar", body: "Abrimos varios territorios de lenguaje, desde palabras reales hasta nombres inventados." },
        { title: "Filtrar", body: "Descartamos los que se confunden, suenan mal o ya se usan en la categoría." },
        { title: "Elegir", body: "Presentamos los finalistas en contexto, con la razón de cada uno, y decidimos contigo." },
      ],
    },
    work: {
      title: "Nombres que ya son marcas",
      items: [
        { caseSlug: "lukatto", photo: "lukatto:pair1", body: "Un nombre inventado, cálido y juguetón. Le dio personalidad a la marca antes de elegir un solo color." },
        { caseSlug: "autip", photo: "autip:pair0", body: "Viene del consejo que te daría un amigo que sabe de carros: claro, honesto y útil." },
        { caseSlug: "lienzo", photo: "lienzo:wide", body: "El viajero es el artista. La marca es el lienzo donde ocurre su viaje." },
        { caseSlug: "albora", photo: "albora:trio0", body: "La primera luz del amanecer, para un proyecto donde cada mañana se siente como un comienzo." },
      ],
    },
    questions: {
      title: "Preguntas sobre naming",
      items: [
        {
          question: "¿El naming incluye el registro de la marca?",
          answer:
            "Podemos ayudarte con eso. En el equipo tenemos abogados que te acompañan en el registro ante la Superintendencia de Industria y Comercio. Conviene hacerlo antes de lanzar, para no tener que cambiar el nombre después.",
        },
        {
          question: "¿El nombre debe explicar lo que hace la empresa?",
          answer:
            "No es obligatorio. Un nombre descriptivo se entiende rápido, pero se parece a otros y puede quedarse corto si el negocio cambia. Uno evocador se distingue más y necesita que la marca lo explique al principio.",
        },
        {
          question: "¿El nombre debería estar en español o en inglés?",
          answer:
            "Depende de tus clientes y de los países donde quieras estar. Lo importante es que las personas que te van a comprar puedan pronunciarlo, escribirlo y buscarlo.",
        },
        {
          question: "¿Pueden crear el nombre de un producto o de un edificio?",
          answer:
            "Sí. El proceso es el mismo, y revisamos además cómo convive ese nombre con el de la empresa y con los demás productos o proyectos.",
        },
      ],
    },
    relatedTitle: "Después del nombre",
  },

  "branding-inmobiliario": {
    title: "Branding inmobiliario para proyectos y constructoras",
    description:
      "Nombre, identidad y relato para proyectos inmobiliarios, constructoras y destinos. Conoce casos de marca en Bogotá, Cartagena y Punta Cana.",
    h1: "Branding inmobiliario",
    serviceType: "Branding inmobiliario",
    areaServed: COLOMBIA,
    intro: [
      "Creamos marcas para proyectos de vivienda, constructoras y destinos. Les damos un nombre, una identidad y una historia que el equipo comercial puede contar desde el primer día.",
    ],
    about: {
      title: "Vender un lugar que todavía no existe",
      paragraphs: [
        "Quien compra sobre planos decide a partir de una promesa. El branding inmobiliario le da forma a esa promesa: qué tipo de vida propone el proyecto, por qué está en ese lugar y qué lo separa del que se construye a dos cuadras.",
        "Metros cuadrados, acabados y zonas comunes se comparan en una tabla. La idea detrás del proyecto es lo que ayuda a recordarlo después de visitar varias salas de ventas.",
      ],
      listTitle: "Una marca de proyecto se usa en",
    },
    services: {
      title: "Qué hacemos para un proyecto inmobiliario",
      slugs: ["research-and-benchmark", "strategic-north", "naming-and-identity", "brand-book", "website-design"],
      notes: {
        "research-and-benchmark":
          "Estudiamos la zona, al comprador y los proyectos con los que vas a competir, para no repetir el mismo discurso.",
        "strategic-north":
          "Encontramos la idea del proyecto en su lugar y en la vida que propone, más allá de la ficha técnica.",
        "naming-and-identity":
          "Creamos un nombre que la gente quiera decir cuando le pregunten dónde vive, y la identidad que lo acompaña.",
        "brand-book":
          "Dejamos reglas claras para la agencia de pauta, quienes hacen los renders y el equipo de ventas.",
        "website-design":
          "Diseñamos el sitio del proyecto para que se entienda rápido y sea fácil pedir información.",
      },
    },
    steps: {
      title: "Del lote al lanzamiento",
      items: [
        { title: "Leer el lugar", body: "Entendemos el terreno, el barrio, la arquitectura y a quién le va a hablar el proyecto." },
        { title: "Definir la promesa", body: "Acordamos con gerencia, diseño y ventas la idea que todos van a contar." },
        { title: "Darle nombre y forma", body: "Desarrollamos el nombre, la identidad y el tono en torno a esa idea." },
        { title: "Preparar la salida", body: "Llevamos la marca a las piezas que ventas necesita para el lanzamiento." },
      ],
    },
    work: {
      title: "Proyectos y destinos",
      items: [
        { caseSlug: "albora", photo: "albora:hero", body: "Vivienda en Bogotá. Un nombre que evoca la primera luz del amanecer y un lujo que se mide en calma." },
        { caseSlug: "altos-de-guayacanes", photo: "altos-de-guayacanes:wide", body: "Una reserva natural cerca de Cartagena, con una marca que habla de pertenecer a la tierra." },
        { caseSlug: "cruise-on-land", photo: "cruise-on-land:hero", body: "Un resort en Punta Cana con la energía de un crucero, en tierra firme." },
        { caseSlug: "altalba-del-camino", photo: "altalba-del-camino:pair1", body: "Una marca inmobiliaria que parte del lugar: el nombre, la identidad y la historia apuntan a lo mismo." },
      ],
    },
    realEstate: {
      hero: "altalba-del-camino:hero",
      uses: [
        { label: "Vallas y cerramiento", photo: "altos-de-guayacanes:hero" },
        { label: "Brochure y presentaciones comerciales", photo: "altalba-del-camino:plate" },
        { label: "Sitio web y pauta digital", photo: "altos-de-guayacanes:pair1" },
        { label: "Señalización", photo: "altos-de-guayacanes:visible2" },
        { label: "La comunidad, cuando las personas ya viven ahí", photo: "cruise-on-land:pair1" },
      ],
    },
    questions: {
      title: "Preguntas de constructoras y promotores",
      items: [
        {
          question: "¿En qué momento del proyecto conviene crear la marca?",
          answer:
            "Antes de producir renders, brochure y sala de ventas. Si la idea está definida, esas piezas salen alineadas y no hay que rehacerlas cuando aparece el nombre.",
        },
        {
          question: "¿La marca del proyecto debe parecerse a la de la constructora?",
          answer:
            "Depende de cuánto respaldo aporta la constructora y de cuántos proyectos tiene. Definimos cómo conviven las dos marcas para que el comprador sepa quién responde y cada proyecto conserve su carácter.",
        },
        {
          question: "¿Trabajan con la agencia y el equipo de ventas que ya tenemos?",
          answer:
            "Sí. Entregamos la marca con lineamientos y ejemplos para que quienes hacen la pauta, los renders y la venta trabajen sobre la misma base.",
        },
        {
          question: "¿También hacen la marca de la constructora?",
          answer:
            "Sí. Podemos trabajar la marca de la empresa, la de un proyecto o la relación entre las dos cuando hay varios desarrollos al mismo tiempo.",
        },
      ],
    },
    relatedTitle: "Más sobre nuestro trabajo",
  },
};

export const servicePages: readonly ServicePageContent[] = SPANISH_ONLY_SLUGS.map((slug) => ({ slug, ...pages[slug] }));

export function getServicePage(slug: string): ServicePageContent | undefined {
  return servicePages.find((page) => page.slug === slug);
}
