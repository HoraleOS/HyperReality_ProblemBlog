import type { Locale, HighlightSlug } from '../i18n/types';

export interface Highlight {
  slug: HighlightSlug;
  name: Record<Locale, string>;
  video: string;
  poster: string;
  accent: string;
}

const video = (slug: string) => `/media/portfolio/${slug}/collage/${slug}.mp4`;
const poster = (slug: string) => `/media/portfolio/${slug}/collage/${slug}.jpg`;

export const highlights: Highlight[] = [
  {
    slug: 'agencias-marketing',
    name: { es: 'AGENCIAS DE MARKETING', en: 'MARKETING AGENCIES' },
    video: video('agencias-marketing'),
    poster: poster('agencias-marketing'),
    accent: '#0f3fff',
  },
  {
    slug: 'salud',
    name: { es: 'SALUD', en: 'HEALTH' },
    video: video('salud'),
    poster: poster('salud'),
    accent: '#00c896',
  },
  {
    slug: 'consumo-masivo',
    name: { es: 'CONSUMO MASIVO', en: 'CONSUMER GOODS' },
    video: video('consumo-masivo'),
    poster: poster('consumo-masivo'),
    accent: '#f97316',
  },
  {
    slug: 'automotriz',
    name: { es: 'AUTOMOTRIZ', en: 'AUTOMOTIVE' },
    video: video('automotriz'),
    poster: poster('automotriz'),
    accent: '#00b4d8',
  },
  {
    slug: 'educacion-universidades',
    name: { es: 'EDUCACIÓN Y UNIVERSIDADES', en: 'EDUCATION & UNIVERSITIES' },
    video: video('educacion-universidades'),
    poster: poster('educacion-universidades'),
    accent: '#6600ff',
  },
  {
    slug: 'moda-lujo-ropa',
    name: { es: 'MODA, LUJO Y ROPA', en: 'FASHION, LUXURY & APPAREL' },
    video: video('moda-lujo-ropa'),
    poster: poster('moda-lujo-ropa'),
    accent: '#c77dff',
  },
  {
    slug: 'turismo-realestate-ciudad',
    name: { es: 'TURISMO, REAL ESTATE Y CIUDAD', en: 'TOURISM, REAL ESTATE & CITY' },
    video: video('turismo-realestate-ciudad'),
    poster: poster('turismo-realestate-ciudad'),
    accent: '#f48c06',
  },
  {
    slug: 'industrial',
    name: { es: 'INDUSTRIAL', en: 'INDUSTRIAL' },
    video: video('industrial'),
    poster: poster('industrial'),
    accent: '#3a0ca3',
  },
];
