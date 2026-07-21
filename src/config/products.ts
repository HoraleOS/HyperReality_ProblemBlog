import type { Locale } from '../i18n/types';

export type ProductSlug =
  '3d-cgi' | 'augmented-reality' | 'virtual-reality' | 'artificial-intelligence';

export interface ProductCard {
  slug: ProductSlug;
  name: string;
  gradient: string;
}

export interface LocalizedProductLanding {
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

export interface ProductLanding extends ProductCard {
  landing: Record<Locale, LocalizedProductLanding>;
}

export const products: ProductLanding[] = [
  {
    slug: '3d-cgi',
    name: '3D + CGI',
    gradient:
      'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.5), transparent 18%), linear-gradient(145deg, #3a0ca3 0%, #0f3fff 100%)',
    landing: {
      es: {
        eyebrow: 'Contenido 3D',
        headline: 'Contenido 3D y CGI que da vida a cualquier idea.',
        summary:
          'Renders, animaciones y assets 3D de alta calidad para campañas, productos y experiencias que necesitan verse impecables en cualquier pantalla.',
        tags: ['3D Render', 'CGI', 'Animation'],
        sections: [
          {
            kicker: 'Producción',
            title: 'De la idea al render final',
            body: 'Modelado, texturizado, iluminación y animación 3D pensados para comunicar producto, marca o concepto con precisión visual.',
          },
          {
            kicker: 'Aplicación',
            title: 'Contenido listo para cualquier canal',
            body: 'Los assets 3D se adaptan a video, redes, e-commerce, AR/VR y presentaciones, manteniendo consistencia visual en todos los formatos.',
          },
        ],
      },
      en: {
        eyebrow: '3D Content',
        headline: '3D and CGI content that brings any idea to life.',
        summary:
          'High-quality 3D renders, animations, and assets for campaigns, products, and experiences that need to look flawless on any screen.',
        tags: ['3D Render', 'CGI', 'Animation'],
        sections: [
          {
            kicker: 'Production',
            title: 'From concept to final render',
            body: 'Modeling, texturing, lighting, and 3D animation built to communicate product, brand, or concept with visual precision.',
          },
          {
            kicker: 'Application',
            title: 'Content ready for any channel',
            body: '3D assets adapt to video, social, e-commerce, AR/VR, and presentations while keeping visual consistency across formats.',
          },
        ],
      },
    },
  },
  {
    slug: 'augmented-reality',
    name: 'Augmented Reality',
    gradient:
      'radial-gradient(circle at 24% 20%, rgba(255,255,255,0.55), transparent 18%), linear-gradient(145deg, #0f3fff 0%, #00b4d8 100%)',
    landing: {
      es: {
        eyebrow: 'Realidad Aumentada',
        headline: 'Experiencias de AR que conectan lo físico con lo digital.',
        summary:
          'Activaciones, probadores virtuales y capas interactivas en AR que transforman productos, espacios y campañas en experiencias memorables.',
        tags: ['AR Commerce', 'Activaciones', 'Retail'],
        sections: [
          {
            kicker: 'Experiencia',
            title: 'Interacción inmediata desde cualquier dispositivo',
            body: 'El usuario puede explorar productos, espacios o contenido en AR directamente desde el navegador o una app, sin fricción.',
          },
          {
            kicker: 'Resultado',
            title: 'Más atención, más conversión',
            body: 'La capa aumentada agrega contexto y valor real al momento de decisión, ideal para retail, eventos y campañas de marca.',
          },
        ],
      },
      en: {
        eyebrow: 'Augmented Reality',
        headline: 'AR experiences that connect the physical and the digital.',
        summary:
          'Activations, virtual try-ons, and interactive AR layers that turn products, spaces, and campaigns into memorable experiences.',
        tags: ['AR Commerce', 'Activations', 'Retail'],
        sections: [
          {
            kicker: 'Experience',
            title: 'Instant interaction from any device',
            body: 'Users can explore products, spaces, or content in AR directly from the browser or an app, with zero friction.',
          },
          {
            kicker: 'Outcome',
            title: 'More attention, more conversion',
            body: 'The augmented layer adds real context and value at the moment of decision, ideal for retail, events, and brand campaigns.',
          },
        ],
      },
    },
  },
  {
    slug: 'virtual-reality',
    name: 'Virtual Reality',
    gradient:
      'radial-gradient(circle at 70% 22%, rgba(255,255,255,0.42), transparent 18%), linear-gradient(145deg, #6600ff 0%, #0f3fff 100%)',
    landing: {
      es: {
        eyebrow: 'Realidad Virtual',
        headline: 'Mundos virtuales inmersivos para contar historias distintas.',
        summary:
          'Experiencias en VR que transportan a la audiencia a espacios, productos y narrativas imposibles de replicar en el mundo físico.',
        tags: ['VR Experience', 'Inmersión', 'Storytelling'],
        sections: [
          {
            kicker: 'Inmersión',
            title: 'Un espacio diseñado para explorar',
            body: 'Cada experiencia en VR se construye para que el usuario sienta presencia real dentro del entorno de marca.',
          },
          {
            kicker: 'Impacto',
            title: 'Historias que se recuerdan',
            body: 'La inmersión total convierte un mensaje simple en una experiencia memorable, ideal para eventos, showrooms y lanzamientos.',
          },
        ],
      },
      en: {
        eyebrow: 'Virtual Reality',
        headline: 'Immersive virtual worlds that tell different stories.',
        summary:
          'VR experiences that transport audiences into spaces, products, and narratives impossible to replicate in the physical world.',
        tags: ['VR Experience', 'Immersion', 'Storytelling'],
        sections: [
          {
            kicker: 'Immersion',
            title: 'A space designed to explore',
            body: 'Every VR experience is built so users feel real presence inside the brand environment.',
          },
          {
            kicker: 'Impact',
            title: 'Stories that stay with you',
            body: 'Full immersion turns a simple message into a memorable experience, ideal for events, showrooms, and launches.',
          },
        ],
      },
    },
  },
  {
    slug: 'artificial-intelligence',
    name: 'Artificial Intelligence',
    gradient:
      'radial-gradient(circle at 50% 28%, rgba(255,255,255,0.45), transparent 17%), linear-gradient(145deg, #0f3fff 0%, #00c896 100%)',
    landing: {
      es: {
        eyebrow: 'Inteligencia Artificial',
        headline: 'IA aplicada a contenido, atención y experiencias de marca.',
        summary:
          'Avatares inteligentes, generación de contenido y experiencias conversacionales que escalan la presencia de marca en cualquier punto de contacto.',
        tags: ['AI Avatar', 'Conversational UX', 'Automatización'],
        sections: [
          {
            kicker: 'Interacción',
            title: 'Un vocero digital listo para conversar',
            body: 'El avatar puede guiar, responder preguntas frecuentes y convertir contenido complejo en una experiencia más humana.',
          },
          {
            kicker: 'Escala',
            title: 'Consistencia de marca en cada punto',
            body: 'La IA permite mostrar casos de uso para retail, eventos, formación, soporte y campañas personalizadas.',
          },
        ],
      },
      en: {
        eyebrow: 'Artificial Intelligence',
        headline: 'AI applied to content, support, and brand experiences.',
        summary:
          'Intelligent avatars, content generation, and conversational experiences that scale brand presence across every touchpoint.',
        tags: ['AI Avatar', 'Conversational UX', 'Automation'],
        sections: [
          {
            kicker: 'Interaction',
            title: 'A digital spokesperson ready to talk',
            body: 'The avatar can guide users, answer common questions, and turn complex content into a more human experience.',
          },
          {
            kicker: 'Scale',
            title: 'Brand consistency at every touchpoint',
            body: 'AI supports retail, events, training, support, and personalized campaign use cases.',
          },
        ],
      },
    },
  },
];

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}
