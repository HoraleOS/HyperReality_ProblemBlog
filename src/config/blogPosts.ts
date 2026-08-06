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
  },
];
