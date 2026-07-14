import type { Locale } from '../i18n/types';

export type ProductSlug =
  | 'hyper-fit'
  | 'hyper-avatar-ai'
  | 'hyper-menu'
  | 'hyper-play'
  | 'hyper-view'
  | 'hyper-build'
  | 'hyper-beauty';

export interface ProductCard {
  slug: ProductSlug;
  name: string;
  technology: string;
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
    slug: 'hyper-fit',
    name: 'Hyper Fit',
    technology: 'Augmented Reality',
    gradient:
      'radial-gradient(circle at 24% 20%, rgba(255,255,255,0.55), transparent 18%), linear-gradient(145deg, #0f3fff 0%, #0a2aaa 100%)',
    landing: {
      es: {
        eyebrow: 'Virtual Try-On',
        headline: 'Prueba productos en AR antes de comprar.',
        summary:
          'Una maqueta para experiencias de probador virtual que conectan catálogo, visualización 3D y decisiones de compra más rápidas.',
        tags: ['AR Commerce', 'Retail', '3D Fit'],
        sections: [
          {
            kicker: 'Experiencia',
            title: 'Una prueba digital clara y memorable',
            body: 'El usuario puede explorar tallas, color, proporción y presencia visual del producto desde el navegador o una activación móvil.',
          },
          {
            kicker: 'Resultado',
            title: 'Menos fricción antes de la compra',
            body: 'La landing muestra cómo se puede reducir incertidumbre con visuales interactivos, CTA directos y una narrativa de producto simple.',
          },
        ],
      },
      en: {
        eyebrow: 'Virtual Try-On',
        headline: 'Try products in AR before buying.',
        summary:
          'A mockup for virtual fitting experiences that connect catalog browsing, 3D visualization, and faster buying decisions.',
        tags: ['AR Commerce', 'Retail', '3D Fit'],
        sections: [
          {
            kicker: 'Experience',
            title: 'A clear and memorable digital try-on',
            body: 'Users can explore size, color, proportion, and product presence directly from the browser or a mobile activation.',
          },
          {
            kicker: 'Outcome',
            title: 'Less friction before purchase',
            body: 'The landing shows how interactive visuals, direct CTAs, and simple product storytelling can reduce uncertainty.',
          },
        ],
      },
    },
  },
  {
    slug: 'hyper-avatar-ai',
    name: 'Hyper Avatar AI',
    technology: 'Artificial Intelligence',
    gradient:
      'radial-gradient(circle at 72% 18%, rgba(255,255,255,0.42), transparent 18%), linear-gradient(145deg, #6600ff 0%, #0f3fff 100%)',
    landing: {
      es: {
        eyebrow: 'AI Experience',
        headline: 'Avatares inteligentes para atención y contenido.',
        summary:
          'Una maqueta para presentar asistentes visuales, voceros digitales y experiencias conversacionales diseñadas para marca.',
        tags: ['AI Avatar', 'Conversational UX', 'Brand Voice'],
        sections: [
          {
            kicker: 'Interacción',
            title: 'Un vocero digital listo para conversar',
            body: 'El avatar puede guiar, responder preguntas frecuentes y convertir contenido complejo en una experiencia más humana.',
          },
          {
            kicker: 'Escala',
            title: 'Consistencia de marca en cada punto',
            body: 'La estructura permite mostrar casos de uso para retail, eventos, formación, soporte y campañas personalizadas.',
          },
        ],
      },
      en: {
        eyebrow: 'AI Experience',
        headline: 'Intelligent avatars for support and content.',
        summary:
          'A mockup for presenting visual assistants, digital spokespeople, and branded conversational experiences.',
        tags: ['AI Avatar', 'Conversational UX', 'Brand Voice'],
        sections: [
          {
            kicker: 'Interaction',
            title: 'A digital spokesperson ready to talk',
            body: 'The avatar can guide users, answer common questions, and turn complex content into a more human experience.',
          },
          {
            kicker: 'Scale',
            title: 'Brand consistency at every touchpoint',
            body: 'The structure supports retail, events, training, support, and personalized campaign use cases.',
          },
        ],
      },
    },
  },
  {
    slug: 'hyper-menu',
    name: 'Hyper Menu',
    technology: 'AR + 3D',
    gradient:
      'radial-gradient(circle at 70% 22%, rgba(255,255,255,0.45), transparent 16%), linear-gradient(145deg, #0f3fff 0%, #00b4d8 100%)',
    landing: {
      es: {
        eyebrow: 'Food & Retail',
        headline: 'Menús 3D que hacen visible el antojo.',
        summary:
          'Una maqueta para restaurantes, food courts y marcas de consumo que quieren transformar platos en experiencias explorables.',
        tags: ['3D Menu', 'Food AR', 'Conversion'],
        sections: [
          {
            kicker: 'Visualización',
            title: 'El producto se entiende antes de pedir',
            body: 'Los platos pueden mostrarse en escala, detalle y contexto para que el usuario tome decisiones con más confianza.',
          },
          {
            kicker: 'Activación',
            title: 'Del QR a una experiencia de marca',
            body: 'El flujo puede iniciar desde mesa, empaque, vitrina o campaña social y terminar en orden, reserva o captura de leads.',
          },
        ],
      },
      en: {
        eyebrow: 'Food & Retail',
        headline: '3D menus that make cravings visible.',
        summary:
          'A mockup for restaurants, food courts, and consumer brands that want to turn dishes into explorable experiences.',
        tags: ['3D Menu', 'Food AR', 'Conversion'],
        sections: [
          {
            kicker: 'Visualization',
            title: 'The product is clear before ordering',
            body: 'Dishes can be shown in scale, detail, and context so users make decisions with more confidence.',
          },
          {
            kicker: 'Activation',
            title: 'From QR to branded experience',
            body: 'The flow can start from a table, package, display, or social campaign and end in an order, booking, or lead capture.',
          },
        ],
      },
    },
  },
  {
    slug: 'hyper-play',
    name: 'Hyper Play',
    technology: 'AR Gaming',
    gradient:
      'radial-gradient(circle at 30% 24%, rgba(255,255,255,0.45), transparent 17%), linear-gradient(145deg, #0f3fff 0%, #00c896 100%)',
    landing: {
      es: {
        eyebrow: 'Interactive Campaign',
        headline: 'Juegos de marca que convierten atención en participación.',
        summary:
          'Una maqueta para campañas gamificadas, activaciones en punto de venta y experiencias AR con mecánicas simples.',
        tags: ['AR Game', 'Engagement', 'Activation'],
        sections: [
          {
            kicker: 'Mecánica',
            title: 'Interacción inmediata y fácil de compartir',
            body: 'La experiencia puede usar retos, recompensas, filtros o dinámicas por tiempo para aumentar participación.',
          },
          {
            kicker: 'Campaña',
            title: 'Una capa interactiva para eventos y lanzamientos',
            body: 'El formato permite extender campañas físicas y digitales con medición, contenido social y llamadas a la acción.',
          },
        ],
      },
      en: {
        eyebrow: 'Interactive Campaign',
        headline: 'Brand games that turn attention into participation.',
        summary:
          'A mockup for gamified campaigns, point-of-sale activations, and AR experiences with simple mechanics.',
        tags: ['AR Game', 'Engagement', 'Activation'],
        sections: [
          {
            kicker: 'Mechanic',
            title: 'Immediate interaction that is easy to share',
            body: 'The experience can use challenges, rewards, filters, or timed dynamics to increase participation.',
          },
          {
            kicker: 'Campaign',
            title: 'An interactive layer for events and launches',
            body: 'The format extends physical and digital campaigns with measurement, social content, and clear calls to action.',
          },
        ],
      },
    },
  },
  {
    slug: 'hyper-view',
    name: 'Hyper View',
    technology: '3D Visualization',
    gradient:
      'radial-gradient(circle at 50% 28%, rgba(255,255,255,0.4), transparent 18%), linear-gradient(145deg, #3a0ca3 0%, #0f3fff 100%)',
    landing: {
      es: {
        eyebrow: 'Product Visualization',
        headline: 'Modelos 3D para explicar productos complejos.',
        summary:
          'Una maqueta para catálogos interactivos, lanzamientos y demostraciones donde el detalle visual vende la idea.',
        tags: ['3D Viewer', 'Catalog', 'Product Demo'],
        sections: [
          {
            kicker: 'Detalle',
            title: 'Explorar, rotar y entender',
            body: 'La experiencia puede mostrar materiales, escala, configuraciones y puntos clave sin depender solo de fotografía.',
          },
          {
            kicker: 'Ventas',
            title: 'Una demo disponible en cualquier pantalla',
            body: 'Ideal para equipos comerciales, e-commerce, ferias y presentaciones donde el producto debe explicarse rápido.',
          },
        ],
      },
      en: {
        eyebrow: 'Product Visualization',
        headline: '3D models for explaining complex products.',
        summary:
          'A mockup for interactive catalogs, launches, and demos where visual detail sells the idea.',
        tags: ['3D Viewer', 'Catalog', 'Product Demo'],
        sections: [
          {
            kicker: 'Detail',
            title: 'Explore, rotate, and understand',
            body: 'The experience can show materials, scale, configurations, and key points without relying only on photography.',
          },
          {
            kicker: 'Sales',
            title: 'A demo available on any screen',
            body: 'Built for sales teams, e-commerce, events, and presentations where the product needs to be explained quickly.',
          },
        ],
      },
    },
  },
  {
    slug: 'hyper-build',
    name: 'Hyper Build',
    technology: 'AR + 3D',
    gradient:
      'radial-gradient(circle at 76% 28%, rgba(255,255,255,0.42), transparent 18%), linear-gradient(145deg, #e85d04 0%, #0f3fff 100%)',
    landing: {
      es: {
        eyebrow: 'Spatial Preview',
        headline: 'Visualiza espacios, stands y arquitectura antes de construir.',
        summary:
          'Una maqueta para mostrar proyectos inmobiliarios, arquitectura efímera y espacios comerciales con claridad visual.',
        tags: ['Spatial AR', 'Architecture', 'Preview'],
        sections: [
          {
            kicker: 'Planeación',
            title: 'Decidir con contexto espacial',
            body: 'El usuario puede entender dimensiones, recorrido, presencia y materiales antes de pasar a producción.',
          },
          {
            kicker: 'Aprobación',
            title: 'Menos ambigüedad entre equipos',
            body: 'La landing plantea un flujo para ventas, aprobación interna y presentación a clientes con visuales concretos.',
          },
        ],
      },
      en: {
        eyebrow: 'Spatial Preview',
        headline: 'Preview spaces, booths, and architecture before building.',
        summary:
          'A mockup for real estate, temporary architecture, and commercial spaces that need visual clarity.',
        tags: ['Spatial AR', 'Architecture', 'Preview'],
        sections: [
          {
            kicker: 'Planning',
            title: 'Decide with spatial context',
            body: 'Users can understand dimensions, flow, presence, and materials before moving into production.',
          },
          {
            kicker: 'Approval',
            title: 'Less ambiguity between teams',
            body: 'The landing supports sales, internal approval, and client presentations with concrete visuals.',
          },
        ],
      },
    },
  },
  {
    slug: 'hyper-beauty',
    name: 'Hyper Beauty',
    technology: 'Virtual Try-On',
    gradient:
      'radial-gradient(circle at 34% 22%, rgba(255,255,255,0.45), transparent 16%), linear-gradient(145deg, #c77dff 0%, #0f3fff 100%)',
    landing: {
      es: {
        eyebrow: 'Beauty Tech',
        headline: 'Prueba tonos y estilos con una experiencia inmersiva.',
        summary:
          'Una maqueta para cosmética, skincare y cuidado personal con visualización interactiva y enfoque mobile first.',
        tags: ['Beauty AR', 'Try-On', 'Personalization'],
        sections: [
          {
            kicker: 'Personalización',
            title: 'El usuario encuentra su versión ideal',
            body: 'La experiencia puede explorar tonos, acabados, combinaciones y recomendaciones de forma rápida y visual.',
          },
          {
            kicker: 'Compra',
            title: 'Del descubrimiento a la acción',
            body: 'La landing muestra un camino de decisión simple: probar, comparar, guardar y avanzar hacia compra o contacto.',
          },
        ],
      },
      en: {
        eyebrow: 'Beauty Tech',
        headline: 'Try shades and styles through an immersive experience.',
        summary:
          'A mockup for cosmetics, skincare, and personal care with interactive visualization and a mobile-first focus.',
        tags: ['Beauty AR', 'Try-On', 'Personalization'],
        sections: [
          {
            kicker: 'Personalization',
            title: 'Users find their ideal version',
            body: 'The experience can explore shades, finishes, combinations, and recommendations quickly and visually.',
          },
          {
            kicker: 'Purchase',
            title: 'From discovery to action',
            body: 'The landing shows a simple decision path: try, compare, save, and move toward purchase or contact.',
          },
        ],
      },
    },
  },
];

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}
