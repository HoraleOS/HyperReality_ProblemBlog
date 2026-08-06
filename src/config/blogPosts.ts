import type { Locale } from '../i18n/types';

export interface BlogPostImage {
  url: string;
  alt: string;
  width: number;
  height: number;
  srcset?: string;
}

export interface BlogPostSeed {
  slug: string;
  publishedAt: string;
  cover: BlogPostImage;
  tags: string[];
  title: Record<Locale, string>;
  excerpt: Record<Locale, string>;
  categoryLabel: Record<Locale, string>;
  body: Record<Locale, string>;
}

export const blogPostSeeds: BlogPostSeed[] = [
  {
    slug: 'interactive-experiences-audience-connection',
    publishedAt: '2026-07-10',
    cover: {
      url: '/images/about-visual.png',
      alt: 'Persona con visor de realidad virtual en un entorno inmersivo',
      width: 1200,
      height: 750,
    },
    tags: ['Interactivity', 'Experience', 'Audiences', 'Engagement'],
    title: {
      es: 'Cómo las Experiencias Interactivas Están Transformando la Conexión con las Audiencias',
      en: 'How Interactive Experiences Are Transforming Audience Connection',
    },
    excerpt: {
      es: 'Descubre cómo la interactividad crea conexiones más profundas y memorables.',
      en: 'Discover how interactivity builds deeper, more memorable connections.',
    },
    categoryLabel: { es: 'Blog Post', en: 'Blog Post' },
    body: {
      es: `
        <p>La interactividad cambia el papel de la audiencia: deja de mirar y empieza a decidir. Cuando una persona puede girar un objeto, elegir un camino o provocar una reacción, la marca deja de contar una historia y pasa a compartirla.</p>
        <h2>De espectador a participante</h2>
        <p>Una experiencia interactiva funciona cuando la primera acción es evidente y la respuesta es inmediata. El objetivo no es mostrar tecnología, sino dar a cada persona algo que hacer y un motivo para intentarlo otra vez.</p>
        <h2>Qué medir en una activación interactiva</h2>
        <p>Más allá del alcance importan el tiempo dedicado, las interacciones por sesión y cuántas personas completan el recorrido. Esas señales indican si la experiencia conecta o si solo llama la atención unos segundos.</p>
        <h2>Por dónde empezar</h2>
        <p>Conviene definir una sola acción principal, probarla con usuarios reales y ajustar el ritmo antes de sumar capas visuales. Una idea simple bien ejecutada sostiene la atención mejor que una demostración cargada de efectos.</p>
      `,
      en: `
        <p>Interactivity changes the role of the audience: people stop watching and start deciding. Once someone can rotate an object, pick a path or trigger a reaction, the brand is no longer telling a story on its own.</p>
        <h2>From viewer to participant</h2>
        <p>An interactive experience works when the first action is obvious and the response is immediate. The goal is not to show off technology, but to give each person something to do and a reason to try again.</p>
        <h2>What to measure in an interactive activation</h2>
        <p>Beyond reach, what matters is time spent, interactions per session and how many people finish the journey. Those signals show whether the experience connects or only holds attention for a few seconds.</p>
        <h2>Where to start</h2>
        <p>Define a single primary action, test it with real users and tune the pacing before adding visual layers. A simple idea executed well holds attention better than a demo loaded with effects.</p>
      `,
    },
  },
  {
    slug: 'technology-revolutionizing-customer-experience',
    publishedAt: '2026-07-04',
    cover: {
      url: '/images/hero-statue-3d.png',
      alt: 'Interfaz digital de experiencia de cliente con valoraciones',
      width: 1200,
      height: 750,
    },
    tags: ['Tech', 'CX', 'Innovation', 'Digital'],
    title: {
      es: 'Cómo la Tecnología Está Revolucionando la Experiencia del Cliente',
      en: 'How Technology Is Revolutionizing the Customer Experience',
    },
    excerpt: {
      es: 'Explora las tecnologías que están redefiniendo cada punto de contacto con el cliente.',
      en: 'Explore the technologies redefining every customer touchpoint.',
    },
    categoryLabel: { es: 'Blog Post', en: 'Blog Post' },
    body: {
      es: `
        <p>Cada punto de contacto, sea una tienda, una aplicación o un mensaje, se compara con el mejor servicio digital que el cliente ya conoce. Ese es el listón real, y la tecnología es la herramienta para alcanzarlo, no el objetivo.</p>
        <h2>El recorrido completo, no la pieza aislada</h2>
        <p>Automatizar una respuesta sirve de poco si el siguiente paso obliga a repetir los mismos datos. La experiencia mejora cuando la información viaja con la persona a lo largo de todo el recorrido.</p>
        <h2>Personalizar sin incomodar</h2>
        <p>Recordar una preferencia o evitar una pregunta repetida aporta valor. La misma capacidad, usada sin transparencia, genera desconfianza: el límite lo marca aquello que el cliente esperaría ver.</p>
        <h2>Velocidad y claridad</h2>
        <p>Una interfaz que carga rápido y explica el estado de cada proceso reduce la fricción más que cualquier función adicional. La percepción de servicio empieza por el tiempo de espera.</p>
      `,
      en: `
        <p>Every touchpoint, whether a store, an app or a message, is compared against the best digital service the customer already knows. That is the real benchmark, and technology is the tool to reach it, not the goal.</p>
        <h2>The whole journey, not the isolated step</h2>
        <p>Automating one reply means little if the next step asks for the same details again. The experience improves when information travels with the person across the entire journey.</p>
        <h2>Personalize without intruding</h2>
        <p>Remembering a preference or skipping a repeated question adds value. The same capability, used without transparency, erodes trust: the limit is whatever the customer would expect to see.</p>
        <h2>Speed and clarity</h2>
        <p>An interface that loads fast and explains the state of every process removes more friction than any extra feature. Perceived service starts with waiting time.</p>
      `,
    },
  },
  {
    slug: '3d-experiences-transforming-brand-marketing',
    publishedAt: '2026-06-26',
    cover: {
      url: '/images/about-visual.png',
      alt: 'Producto en una experiencia 3D inmersiva',
      width: 1200,
      height: 750,
    },
    tags: ['3D', 'Marketing', 'Branding', 'Immersive'],
    title: {
      es: 'Cómo las Experiencias 3D Están Transformando el Marketing de las Marcas',
      en: 'How 3D Experiences Are Transforming Brand Marketing',
    },
    excerpt: {
      es: 'Las experiencias 3D inmersivas están llevando el storytelling de marca al siguiente nivel.',
      en: 'Immersive 3D experiences are taking brand storytelling to the next level.',
    },
    categoryLabel: { es: 'Blog Post', en: 'Blog Post' },
    body: {
      es: `
        <p>Un modelo 3D permite mostrar el producto tal como es: girarlo, acercarlo y verlo en contexto antes de decidir. Ese nivel de detalle acerca la comunicación al momento de la compra.</p>
        <h2>Del render fijo al objeto explorable</h2>
        <p>La fotografía muestra el ángulo que eligió la marca; el 3D deja que cada persona elija el suyo. Una misma pieza sirve después para la campaña, la ficha de producto y la activación presencial.</p>
        <h2>Peso, carga y compatibilidad</h2>
        <p>Una experiencia 3D solo funciona si abre rápido en un teléfono de gama media. Optimizar geometría y texturas forma parte del diseño, no es un ajuste posterior.</p>
        <h2>Medir el impacto</h2>
        <p>Las interacciones con el modelo, el tiempo de exploración y el avance hacia el siguiente paso muestran si el 3D aporta a la decisión o solo decora la página.</p>
      `,
      en: `
        <p>A 3D model shows the product as it is: rotate it, zoom in and see it in context before deciding. That level of detail brings the message closer to the moment of purchase.</p>
        <h2>From fixed render to explorable object</h2>
        <p>Photography shows the angle the brand chose; 3D lets each person choose their own. The same asset later serves the campaign, the product page and the on-site activation.</p>
        <h2>Weight, loading and compatibility</h2>
        <p>A 3D experience only works if it opens quickly on a mid-range phone. Optimizing geometry and textures is part of the design, not a later adjustment.</p>
        <h2>Measuring the impact</h2>
        <p>Interactions with the model, exploration time and progress toward the next step reveal whether 3D supports the decision or merely decorates the page.</p>
      `,
    },
  },
  {
    slug: 'fooh-capture-attention-digital-marketing',
    publishedAt: '2026-06-18',
    cover: {
      url: '/images/hero-statue-3d.png',
      alt: 'Valla digital urbana con contenido dinámico',
      width: 1200,
      height: 750,
    },
    tags: ['FOOH', 'OOH', 'Advertising', 'Attention'],
    title: {
      es: 'FOOH: La Nueva Forma de Capturar Atención en el Marketing Digital',
      en: 'FOOH: The New Way to Capture Attention in Digital Marketing',
    },
    excerpt: {
      es: 'El Future of Out of Home: más dinámico, medible e imposible de ignorar.',
      en: 'The Future of Out of Home: more dynamic, measurable and impossible to ignore.',
    },
    categoryLabel: { es: 'Blog Post', en: 'Blog Post' },
    body: {
      es: `
        <p>El FOOH parte de una idea sencilla: usar una valla, una fachada o un espacio real como escenario de una pieza digital imposible de producir en el mundo físico. El resultado se consume en redes, no en la calle.</p>
        <h2>Qué lo diferencia de la publicidad exterior</h2>
        <p>La publicidad exterior tradicional depende de la ubicación y del tráfico peatonal. El FOOH depende del guion y del realismo: la escena debe resultar creíble en los primeros segundos.</p>
        <h2>Producción y realismo</h2>
        <p>El montaje exige coherencia de luz, perspectiva y escala con el material grabado. Cualquier desajuste rompe la ilusión y, con ella, el motivo por el que la pieza se comparte.</p>
        <h2>Cuándo tiene sentido</h2>
        <p>Funciona mejor con lanzamientos y mensajes visuales simples, donde una sola imagen resume la idea. Para campañas que exigen explicación conviene combinarlo con formatos que permitan desarrollarla.</p>
      `,
      en: `
        <p>FOOH starts from a simple idea: use a billboard, a façade or a real space as the stage for a digital piece that could never be produced physically. The result is watched on social feeds, not on the street.</p>
        <h2>What sets it apart from out-of-home advertising</h2>
        <p>Traditional out-of-home depends on location and foot traffic. FOOH depends on the script and on realism: the scene has to feel believable within the first seconds.</p>
        <h2>Production and realism</h2>
        <p>The composite demands consistent light, perspective and scale against the recorded footage. Any mismatch breaks the illusion, and with it the reason people share the piece.</p>
        <h2>When it makes sense</h2>
        <p>It works best for launches and simple visual messages, where a single image sums up the idea. Campaigns that need explaining should pair it with formats that allow for it.</p>
      `,
    },
  },
];
