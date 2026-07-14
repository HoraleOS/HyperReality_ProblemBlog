import type { Locale, HighlightSlug } from '../i18n/types';
import { highlights } from './highlights';

export interface LocalizedPortfolioLanding {
  eyebrow: string;
  headline: string;
  summary: string;
  tags: string[];
  sections: {
    kicker: string;
    title: string;
    body: string;
  }[];
}

export interface PortfolioLanding {
  slug: HighlightSlug;
  name: string;
  accent: string;
  video: string;
  poster: string;
  landing: Record<Locale, LocalizedPortfolioLanding>;
}

const portfolioContent: Record<HighlightSlug, Record<Locale, LocalizedPortfolioLanding>> = {
  cantonesa: {
    es: {
      eyebrow: 'FOOH Campaign',
      headline: 'Un antojo convertido en impacto visual.',
      summary:
        'Maqueta de caso para una pieza FOOH enfocada en textura, color y una presentación de producto imposible de ignorar.',
      tags: ['FOOH', 'Food CGI', 'Social Content'],
      sections: [
        {
          kicker: 'Concepto',
          title: 'Hacer que el producto se sienta cercano',
          body: 'La narrativa visual lleva el antojo a escala urbana para crear reconocimiento inmediato y recuerdo de marca.',
        },
        {
          kicker: 'Entrega',
          title: 'Contenido listo para campaña',
          body: 'El caso se estructura para mostrar concepto, producción 3D, composición y adaptación a formatos sociales.',
        },
      ],
    },
    en: {
      eyebrow: 'FOOH Campaign',
      headline: 'A craving turned into visual impact.',
      summary:
        'A case mockup for a FOOH piece focused on texture, color, and an impossible-to-ignore product presentation.',
      tags: ['FOOH', 'Food CGI', 'Social Content'],
      sections: [
        {
          kicker: 'Concept',
          title: 'Make the product feel close',
          body: 'The visual narrative takes craving to urban scale to create instant recognition and brand recall.',
        },
        {
          kicker: 'Delivery',
          title: 'Campaign-ready content',
          body: 'The case is structured to show concept, 3D production, compositing, and adaptation for social formats.',
        },
      ],
    },
  },
  cayala: {
    es: {
      eyebrow: 'Interactive Installation',
      headline: 'Un espacio físico convertido en experiencia digital.',
      summary:
        'Maqueta de caso para una instalación que mezcla 3D, motion y ambientación para elevar la visita en sitio.',
      tags: ['Installation', '3D Motion', 'Experience'],
      sections: [
        {
          kicker: 'Espacio',
          title: 'Diseñar una experiencia que se recorre',
          body: 'La propuesta permite transformar una ubicación en un momento interactivo, medible y fácil de compartir.',
        },
        {
          kicker: 'Memoria',
          title: 'Crear una razón para detenerse',
          body: 'La composición visual ayuda a que el público conecte con el lugar y recuerde la activación.',
        },
      ],
    },
    en: {
      eyebrow: 'Interactive Installation',
      headline: 'A physical space turned into a digital experience.',
      summary:
        'A case mockup for an installation blending 3D, motion, and ambience to elevate an on-site visit.',
      tags: ['Installation', '3D Motion', 'Experience'],
      sections: [
        {
          kicker: 'Space',
          title: 'Design an experience people move through',
          body: 'The proposal turns a location into an interactive, measurable, and shareable moment.',
        },
        {
          kicker: 'Memory',
          title: 'Create a reason to stop',
          body: 'The visual composition helps audiences connect with the place and remember the activation.',
        },
      ],
    },
  },
  distefano: {
    es: {
      eyebrow: 'Urban CGI',
      headline: 'Una batalla épica llevada a la ciudad.',
      summary:
        'Maqueta de caso para una pieza CGI con narrativa de alto impacto, escala urbana y estética fandom.',
      tags: ['CGI', 'FOOH', 'Entertainment'],
      sections: [
        {
          kicker: 'Narrativa',
          title: 'Usar cultura visual para capturar atención',
          body: 'La pieza funciona como un evento digital que mezcla sorpresa, referencia cultural y una marca en primer plano.',
        },
        {
          kicker: 'Producción',
          title: 'Integrar escala, movimiento y credibilidad',
          body: 'El caso muestra cómo una escena imposible puede sentirse presente si la composición respeta espacio y cámara.',
        },
      ],
    },
    en: {
      eyebrow: 'Urban CGI',
      headline: 'An epic battle brought into the city.',
      summary:
        'A case mockup for a high-impact CGI piece with urban scale and fandom-driven aesthetics.',
      tags: ['CGI', 'FOOH', 'Entertainment'],
      sections: [
        {
          kicker: 'Narrative',
          title: 'Use visual culture to capture attention',
          body: 'The piece works as a digital event that blends surprise, cultural reference, and a brand in the foreground.',
        },
        {
          kicker: 'Production',
          title: 'Integrate scale, motion, and credibility',
          body: 'The case shows how an impossible scene can feel present when composition respects space and camera.',
        },
      ],
    },
  },
  dominos: {
    es: {
      eyebrow: 'Product FOOH',
      headline: 'Un lanzamiento de producto llevado a escala monumental.',
      summary:
        'Maqueta de caso para una campaña donde 3D y tracking visual convierten un producto en una escena memorable.',
      tags: ['3D Tracking', 'Food Campaign', 'Launch'],
      sections: [
        {
          kicker: 'Producto',
          title: 'Hacer visible el diferencial',
          body: 'La pieza amplifica textura, tamaño y movimiento para que la oferta sea entendible en segundos.',
        },
        {
          kicker: 'Distribución',
          title: 'Diseñar para alcance social',
          body: 'El caso plantea entregables para video corto, teasers, piezas verticales y adaptaciones de campaña.',
        },
      ],
    },
    en: {
      eyebrow: 'Product FOOH',
      headline: 'A product launch taken to monumental scale.',
      summary:
        'A case mockup for a campaign where 3D and visual tracking turn a product into a memorable scene.',
      tags: ['3D Tracking', 'Food Campaign', 'Launch'],
      sections: [
        {
          kicker: 'Product',
          title: 'Make the differentiator visible',
          body: 'The piece amplifies texture, size, and motion so the offer is understood in seconds.',
        },
        {
          kicker: 'Distribution',
          title: 'Design for social reach',
          body: 'The case supports short video, teasers, vertical pieces, and campaign adaptations.',
        },
      ],
    },
  },
  parqueLasAmericas: {
    es: {
      eyebrow: 'Virtual World',
      headline: 'Un centro comercial reinterpretado como universo jugable.',
      summary:
        'Maqueta de caso para llevar un espacio físico a un lenguaje digital familiar, creativo y participativo.',
      tags: ['Minecraft', 'Virtual Space', 'Community'],
      sections: [
        {
          kicker: 'Mundo',
          title: 'Traducir arquitectura en exploración',
          body: 'La experiencia convierte un lugar reconocible en un entorno donde el público puede mirar, recorrer y compartir.',
        },
        {
          kicker: 'Comunidad',
          title: 'Conectar con audiencias nuevas',
          body: 'El formato abre posibilidades para retos, contenido social, activaciones educativas y eventos digitales.',
        },
      ],
    },
    en: {
      eyebrow: 'Virtual World',
      headline: 'A mall reimagined as a playable universe.',
      summary:
        'A case mockup for bringing a physical space into a familiar, creative, and participatory digital language.',
      tags: ['Minecraft', 'Virtual Space', 'Community'],
      sections: [
        {
          kicker: 'World',
          title: 'Translate architecture into exploration',
          body: 'The experience turns a recognizable place into an environment people can see, explore, and share.',
        },
        {
          kicker: 'Community',
          title: 'Connect with new audiences',
          body: 'The format opens paths for challenges, social content, educational activations, and digital events.',
        },
      ],
    },
  },
  oaklandPlace: {
    es: {
      eyebrow: 'Retail FOOH',
      headline: 'Un rooftop convertido en una escena viral.',
      summary:
        'Maqueta de caso para una pieza FOOH que usa escala, sorpresa y producto visual para impulsar recordación.',
      tags: ['Retail', 'FOOH', 'Viral Content'],
      sections: [
        {
          kicker: 'Atención',
          title: 'Interrumpir el scroll con una imagen imposible',
          body: 'La escena usa un gesto visual simple y grande para que la marca destaque dentro de un entorno cotidiano.',
        },
        {
          kicker: 'Marca',
          title: 'Conectar ubicación y campaña',
          body: 'El caso muestra cómo un punto físico puede volverse contenido digital con narrativa propia.',
        },
      ],
    },
    en: {
      eyebrow: 'Retail FOOH',
      headline: 'A rooftop turned into a viral scene.',
      summary:
        'A case mockup for a FOOH piece using scale, surprise, and product visuals to increase recall.',
      tags: ['Retail', 'FOOH', 'Viral Content'],
      sections: [
        {
          kicker: 'Attention',
          title: 'Interrupt the scroll with an impossible image',
          body: 'The scene uses a simple, large visual gesture so the brand stands out inside an everyday location.',
        },
        {
          kicker: 'Brand',
          title: 'Connect location and campaign',
          body: 'The case shows how a physical point can become digital content with its own narrative.',
        },
      ],
    },
  },
  portales: {
    es: {
      eyebrow: 'Immersive FOOH',
      headline: 'Una invasión jurásica creada para sorprender.',
      summary:
        'Maqueta de caso para una experiencia FOOH inmersiva con criaturas, espacio público y narrativa de alto impacto.',
      tags: ['Immersive CGI', 'FOOH', 'Mall Activation'],
      sections: [
        {
          kicker: 'Escala',
          title: 'Convertir el espacio en escenario',
          body: 'La pieza usa criaturas, movimiento y contexto real para crear una escena que se siente integrada al lugar.',
        },
        {
          kicker: 'Impacto',
          title: 'Diseñar un momento para compartir',
          body: 'El caso se estructura para generar sorpresa, conversación y distribución orgánica en canales sociales.',
        },
      ],
    },
    en: {
      eyebrow: 'Immersive FOOH',
      headline: 'A Jurassic invasion built to surprise.',
      summary:
        'A case mockup for an immersive FOOH experience with creatures, public space, and high-impact storytelling.',
      tags: ['Immersive CGI', 'FOOH', 'Mall Activation'],
      sections: [
        {
          kicker: 'Scale',
          title: 'Turn the space into a stage',
          body: 'The piece uses creatures, motion, and real context to create a scene that feels integrated into the location.',
        },
        {
          kicker: 'Impact',
          title: 'Design a moment worth sharing',
          body: 'The case is structured to create surprise, conversation, and organic distribution across social channels.',
        },
      ],
    },
  },
};

export const portfolioLandings: PortfolioLanding[] = highlights.map((highlight) => ({
  slug: highlight.slug,
  name: highlight.name,
  accent: highlight.accent,
  video: highlight.slug === 'distefano' ? '' : highlight.video,
  poster: highlight.slug === 'distefano' ? '/images/about-visual.png' : highlight.poster,
  landing: portfolioContent[highlight.slug],
}));

export function getPortfolioBySlug(slug: string) {
  return portfolioLandings.find((item) => item.slug === slug);
}
