import type { HighlightSlug } from '../i18n/types';

export interface Highlight {
  slug: HighlightSlug;
  name: string;
  video: string;
  poster: string;
  accent: string;
}

const video = (slug: string) => `/videos/${slug}.mp4`;
const poster = (slug: string) => `/videos/${slug}.jpg`;

export const highlights: Highlight[] = [
  {
    slug: 'cantonesa',
    name: 'CANTONESA',
    video: video('cantonesa'),
    poster: poster('cantonesa'),
    accent: '#e85d04',
  },
  {
    slug: 'cayala',
    name: 'CAYALÁ',
    video: video('cayala'),
    poster: poster('cayala'),
    accent: '#0f3fff',
  },
  {
    slug: 'distefano',
    name: 'DISTEFANO x EVANGELION',
    video: video('distefano'),
    poster: poster('distefano'),
    accent: '#6600ff',
  },
  {
    slug: 'dominos',
    name: "DOMINO'S",
    video: video('dominos'),
    poster: poster('dominos'),
    accent: '#00b4d8',
  },
  {
    slug: 'parqueLasAmericas',
    name: 'CC PARQUE LAS AMÉRICAS',
    video: video('parqueLasAmericas'),
    poster: poster('parqueLasAmericas'),
    accent: '#00c896',
  },
  {
    slug: 'oaklandPlace',
    name: 'OAKLAND PLACE',
    video: video('oaklandPlace'),
    poster: poster('oaklandPlace'),
    accent: '#f48c06',
  },
  {
    slug: 'portales',
    name: 'CC PORTALES',
    video: video('portales'),
    poster: poster('portales'),
    accent: '#3a0ca3',
  },
];
