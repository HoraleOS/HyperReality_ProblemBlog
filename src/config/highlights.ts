import type { HighlightSlug } from '../i18n/types';

export interface Highlight {
  slug: HighlightSlug;
  name: string;
  video: string | null;
  poster: string | null;
  accent: string;
}

export const highlights: Highlight[] = [
  { slug: 'cantonesa', name: 'CANTONESA', video: null, poster: null, accent: '#e85d04' },
  { slug: 'cayala', name: 'CAYALÁ', video: null, poster: null, accent: '#0f3fff' },
  {
    slug: 'distefano',
    name: 'DISTEFANO x EVANGELION',
    video: null,
    poster: null,
    accent: '#6600ff',
  },
  { slug: 'dominos', name: "DOMINO'S", video: null, poster: null, accent: '#00b4d8' },
  {
    slug: 'parqueLasAmericas',
    name: 'CC PARQUE LAS AMÉRICAS',
    video: null,
    poster: null,
    accent: '#00c896',
  },
  { slug: 'oaklandPlace', name: 'OAKLAND PLACE', video: null, poster: null, accent: '#f48c06' },
  { slug: 'portales', name: 'CC PORTALES', video: null, poster: null, accent: '#3a0ca3' },
];
