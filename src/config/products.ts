import type { Locale } from '../i18n/types';

export type ProductSlug =
  '3d-cgi' | 'augmented-reality' | 'virtual-reality' | 'artificial-intelligence';

export interface ProductCard {
  slug: ProductSlug;
  name: Record<Locale, string>;
  gradient: string;
  video?: string;
  poster?: string;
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
  clientStories?: {
    client: string;
    slug: string;
    quote: string;
  }[];
}

export interface ProductLanding extends ProductCard {
  landing: Record<Locale, LocalizedProductLanding>;
}

export const products: ProductLanding[] = [
  {
    slug: '3d-cgi',
    name: { es: '3D + CGI', en: '3D + CGI' },
    gradient:
      'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.5), transparent 18%), linear-gradient(145deg, #3a0ca3 0%, #0f3fff 100%)',
    video: '/media/products/3d-cgi/hero/3d-cgi.mp4',
    poster: '/media/products/3d-cgi/hero/3d-cgi.jpg',
    landing: {
      es: {
        eyebrow: 'Contenido 3D',
        headline:
          'Haz que tu marca destaque con contenido hiperrealista diseñado para captar miradas y aumentar las ventas en tu marca.',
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
        clientStories: [
          {
            client: 'Kia',
            slug: 'kia',
            quote:
              'Creamos una experiencia visual para KIA que combina creatividad y tecnología para presentar sus vehículos de una manera más impactante y memorable.',
          },
          {
            client: 'Oakland',
            slug: 'oakland',
            quote:
              'Con creatividad y tecnología, ayudamos a Oakland Space a captar la atención del público y fortalecer su posicionamiento mediante contenido innovador.',
          },
          {
            client: 'Bayer',
            slug: 'bayer',
            quote:
              'Creamos una experiencia para Bayer que combina tecnología e innovación para comunicar sus mensajes de forma más dinámica, clara e impactante.',
          },
          {
            client: 'Chíky',
            slug: 'chikys',
            quote:
              'Llevamos el universo de Stranger Things a Chíky mediante una experiencia inmersiva que convirtió una promoción en un momento divertido, compartible y memorable.',
          },
        ],
      },
      en: {
        eyebrow: '3D Content',
        headline:
          'Make your brand stand out with hyperrealistic content designed to capture attention and drive more sales.',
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
        clientStories: [
          {
            client: 'Kia',
            slug: 'kia',
            quote:
              'We created a visual experience for KIA that combines creativity and technology to present their vehicles in a more impactful and memorable way.',
          },
          {
            client: 'Oakland',
            slug: 'oakland',
            quote:
              "With creativity and technology, we helped Oakland Space capture the audience's attention and strengthen its positioning through innovative content.",
          },
          {
            client: 'Bayer',
            slug: 'bayer',
            quote:
              'We created an experience for Bayer that combines technology and innovation to communicate their messages in a more dynamic, clear, and impactful way.',
          },
          {
            client: 'Chíky',
            slug: 'chikys',
            quote:
              'We brought the Stranger Things universe to Chíky through an immersive experience that turned a promotion into a fun, shareable, and memorable moment.',
          },
        ],
      },
    },
  },
  {
    slug: 'augmented-reality',
    name: { es: 'Realidad Aumentada', en: 'Augmented Reality' },
    gradient:
      'radial-gradient(circle at 24% 20%, rgba(255,255,255,0.55), transparent 18%), linear-gradient(145deg, #0f3fff 0%, #00b4d8 100%)',
    video: '/media/products/augmented-reality/hero/augmented-reality.mp4',
    poster: '/media/products/augmented-reality/hero/augmented-reality.jpg',
    landing: {
      es: {
        eyebrow: 'Realidad Aumentada',
        headline:
          'Transforma la forma en que tus clientes interactúan con tu marca mediante experiencias de Realidad Aumentada que generan impacto y aumentan el engagement.',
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
        clientStories: [
          {
            client: 'Adrenaline',
            slug: 'adrenaline',
            quote:
              'Una experiencia inmersiva creada para Adrenaline que combina innovación, emoción y tecnología para generar un impacto que los usuarios recuerdan.',
          },
          {
            client: 'Pollo Campero',
            slug: 'pollo-campero',
            quote:
              'Con Realidad Aumentada ayudamos a Pollo Campero a ofrecer una experiencia innovadora que captó la atención del público y convirtió una visita en un momento memorable.',
          },
          {
            client: "McDonald's",
            slug: 'mcdonalds',
            quote:
              "Diseñamos una experiencia inmersiva para McDonald's que combina tecnología y entretenimiento para crear momentos que los clientes recuerdan y comparten.",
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
        clientStories: [
          {
            client: 'Adrenaline',
            slug: 'adrenaline',
            quote:
              'An immersive experience created for Adrenaline that combines innovation, emotion, and technology to generate an impact users remember.',
          },
          {
            client: 'Pollo Campero',
            slug: 'pollo-campero',
            quote:
              "With Augmented Reality, we helped Pollo Campero offer an innovative experience that captured the audience's attention and turned a visit into a memorable moment.",
          },
          {
            client: "McDonald's",
            slug: 'mcdonalds',
            quote:
              "We designed an immersive experience for McDonald's that combines technology and entertainment to create moments customers remember and share.",
          },
        ],
      },
    },
  },
  {
    slug: 'virtual-reality',
    name: { es: 'Realidad Virtual', en: 'Virtual Reality' },
    gradient:
      'radial-gradient(circle at 70% 22%, rgba(255,255,255,0.42), transparent 18%), linear-gradient(145deg, #6600ff 0%, #0f3fff 100%)',
    video: '/media/products/virtual-reality/hero/virtual-reality.mp4',
    poster: '/media/products/virtual-reality/hero/virtual-reality.jpg',
    landing: {
      es: {
        eyebrow: 'Realidad Virtual',
        headline:
          'Convierte una idea en una experiencia inmersiva. Diseñamos soluciones de Realidad Virtual que atraen clientes, fortalecen tu marca y generan resultados.',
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
        clientStories: [
          {
            client: 'Colgate',
            slug: 'colgate',
            quote:
              'Con Realidad Virtual ayudamos a Colgate a convertir un mensaje en una experiencia memorable, captando la atención del público y fortaleciendo la conexión con la marca.',
          },
          {
            client: 'Suzuki',
            slug: 'suzuki',
            quote:
              'Con Realidad Virtual ayudamos a Suzuki a transformar una demostración tradicional en una experiencia inmersiva que genera mayor impacto y recordación de marca.',
          },
          {
            client: 'Transequipos',
            slug: 'transequipos',
            quote:
              'Con Realidad Virtual ayudamos a Transequipos a convertir la demostración de equipos en una experiencia inmersiva, interactiva y memorable que fortalece la percepción de la marca.',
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
        clientStories: [
          {
            client: 'Colgate',
            slug: 'colgate',
            quote:
              "With Virtual Reality, we helped Colgate turn a message into a memorable experience, capturing the audience's attention and strengthening their connection with the brand.",
          },
          {
            client: 'Suzuki',
            slug: 'suzuki',
            quote:
              'With Virtual Reality, we helped Suzuki transform a traditional demonstration into an immersive experience that drives greater impact and brand recall.',
          },
          {
            client: 'Transequipos',
            slug: 'transequipos',
            quote:
              'With Virtual Reality, we helped Transequipos turn equipment demonstrations into an immersive, interactive, and memorable experience that strengthens brand perception.',
          },
        ],
      },
    },
  },
  {
    slug: 'artificial-intelligence',
    name: { es: 'Inteligencia Artificial', en: 'Artificial Intelligence' },
    gradient:
      'radial-gradient(circle at 50% 28%, rgba(255,255,255,0.45), transparent 17%), linear-gradient(145deg, #0f3fff 0%, #00c896 100%)',
    video: '/media/products/artificial-intelligence/hero/artificial-intelligence.mp4',
    poster: '/media/products/artificial-intelligence/hero/artificial-intelligence.jpg',
    landing: {
      es: {
        eyebrow: 'Inteligencia Artificial',
        headline:
          'Impulsa el crecimiento de tu empresa con soluciones de inteligencia artificial que automatizan tareas, mejoran la atención al cliente y aumentan la eficiencia.',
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
        clientStories: [
          {
            client: 'Botran',
            slug: 'botran',
            quote:
              'Creamos una experiencia con Inteligencia Artificial para Botran, combinando innovación y creatividad para ofrecer una nueva forma de interactuar con la marca.',
          },
          {
            client: 'Remington',
            slug: 'remington',
            quote:
              'Este proyecto para Remington muestra cómo la Inteligencia Artificial puede transformar una campaña en una experiencia interactiva que genera mayor engagement y recordación.',
          },
          {
            client: 'Pollo Campero',
            slug: 'pollo-campero',
            quote:
              'Con Inteligencia Artificial ayudamos a Pollo Campero a crear una experiencia que impulsa el engagement, aumenta la participación y genera mayor recordación.',
          },
          {
            client: 'Unión Europea',
            slug: 'union-europea',
            quote:
              'Una solución de Inteligencia Artificial diseñada para ofrecer una experiencia más inteligente, accesible y eficiente para los usuarios.',
          },
          {
            client: 'BMW',
            slug: 'bmw',
            quote:
              'Con Inteligencia Artificial creamos para BMW una experiencia que acerca la marca a su audiencia y convierte la innovación en algo tangible.',
          },
          {
            client: 'GRS',
            slug: 'grs',
            quote:
              'Este proyecto para GRS muestra cómo la Inteligencia Artificial puede transformar la comunicación de producto en una experiencia cercana y memorable.',
          },
          {
            client: 'Karol G',
            slug: 'karol-g',
            quote:
              'Una experiencia con Inteligencia Artificial creada para Karol G, que combina creatividad y tecnología para conectar con su audiencia de una forma distinta.',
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
        clientStories: [
          {
            client: 'Botran',
            slug: 'botran',
            quote:
              'We created an Artificial Intelligence experience for Botran, combining innovation and creativity to offer a new way to interact with the brand.',
          },
          {
            client: 'Remington',
            slug: 'remington',
            quote:
              'This project for Remington shows how Artificial Intelligence can transform a campaign into an interactive experience that drives greater engagement and recall.',
          },
          {
            client: 'Pollo Campero',
            slug: 'pollo-campero',
            quote:
              'With Artificial Intelligence, we helped Pollo Campero create an experience that boosts engagement, increases participation, and drives greater recall.',
          },
          {
            client: 'European Union',
            slug: 'union-europea',
            quote:
              'An Artificial Intelligence solution designed to offer users a smarter, more accessible, and more efficient experience.',
          },
          {
            client: 'BMW',
            slug: 'bmw',
            quote:
              'With Artificial Intelligence, we created an experience for BMW that brings the brand closer to its audience and turns innovation into something tangible.',
          },
          {
            client: 'GRS',
            slug: 'grs',
            quote:
              'This project for GRS shows how Artificial Intelligence can turn product communication into a closer, more memorable experience.',
          },
          {
            client: 'Karol G',
            slug: 'karol-g',
            quote:
              'An Artificial Intelligence experience created for Karol G, combining creativity and technology to connect with the audience in a different way.',
          },
        ],
      },
    },
  },
];

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}
