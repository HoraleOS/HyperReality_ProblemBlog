export interface Client {
  slug: string;
  name: string;
  logo: string;
  accent: string;
  surface?: string;
}

export const clients: Client[] = [
  {
    slug: 'mcdonalds',
    name: "McDonald's",
    logo: '/logos/clients/mcdonalds.svg',
    accent: '#ffc72c',
  },
  { slug: 'subway', name: 'Subway', logo: '/logos/clients/subway.svg', accent: '#008c45' },
  { slug: 'pepsi', name: 'Pepsi', logo: '/logos/clients/pepsi.svg', accent: '#005cb9' },
  { slug: 'ddb', name: 'DDB', logo: '/logos/clients/ddb.svg', accent: '#ffc500' },
  {
    slug: 'warner-music-group',
    name: 'Warner Music Group',
    logo: '/logos/clients/warner-music-group.png',
    accent: '#1c3f94',
  },
  { slug: 'walmart', name: 'Walmart', logo: '/logos/clients/walmart.svg', accent: '#0071ce' },
  { slug: 'bayer', name: 'Bayer', logo: '/logos/clients/bayer.svg', accent: '#00a0d7' },
  {
    slug: 'empire-music-festival',
    name: 'Empire Music Festival',
    logo: '/logos/clients/empire-music-festival.svg',
    accent: '#111111',
  },
  {
    slug: 'cerveza-gallo',
    name: 'Cerveza Gallo',
    logo: '/logos/clients/cerveza-gallo.png',
    accent: '#d20a11',
  },
  { slug: 'grs', name: 'GRS Electrodomésticos', logo: '/logos/clients/grs.png', accent: '#f0aa00' },
  { slug: 'neon16', name: 'Neon16', logo: '/logos/clients/neon16.png', accent: '#f15a24' },
  { slug: 'dunkin', name: "Dunkin'", logo: '/logos/clients/dunkin.svg', accent: '#f58220' },
  {
    slug: 'cmi',
    name: 'Corporación Multi Inversiones',
    logo: '/logos/clients/cmi.png',
    accent: '#77674d',
  },
  {
    slug: 'ranked-music',
    name: 'Ranked Music',
    logo: '/logos/clients/ranked-music.svg',
    accent: '#202020',
  },
  {
    slug: 'adoc',
    name: 'Adoc',
    logo: '/logos/clients/adoc.png',
    accent: '#d71920',
    surface: '#171717',
  },
  {
    slug: 'ufm',
    name: 'Universidad Francisco Marroquín',
    logo: '/logos/clients/ufm.png',
    accent: '#767676',
    surface: '#171717',
  },
];
