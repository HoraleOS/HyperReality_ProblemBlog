export interface Client {
  slug: string;
  name: string;
  logo: string;
  accent: string;
  surface?: string;
  invertLogo?: boolean;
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
    invertLogo: true,
  },
  {
    slug: 'ufm',
    name: 'Universidad Francisco Marroquín',
    logo: '/logos/clients/ufm.png',
    accent: '#767676',
  },
  { slug: 'colgate', name: 'Colgate', logo: '/logos/clients/colgate.png', accent: '#e2231a' },
  {
    slug: 'dominos',
    name: "Domino's Pizza",
    logo: '/logos/clients/dominos.png',
    accent: '#0f6ab4',
  },
  {
    slug: 'dorada-ice',
    name: 'Dorada Ice',
    logo: '/logos/clients/dorada-ice.png',
    accent: '#f5b301',
  },
  { slug: 'epa', name: 'EPA', logo: '/logos/clients/epa.png', accent: '#e30613' },
  { slug: 'eucerin', name: 'Eucerin', logo: '/logos/clients/eucerin.png', accent: '#003057' },
  {
    slug: 'interbanco',
    name: 'Interbanco',
    logo: '/logos/clients/interbanco.png',
    accent: '#003c71',
  },
  { slug: 'isuzu', name: 'Isuzu', logo: '/logos/clients/isuzu.png', accent: '#cc0000' },
  { slug: 'kemik', name: 'Kemik', logo: '/logos/clients/kemik.png', accent: '#f7941e' },
  { slug: 'molvu', name: 'Molvu', logo: '/logos/clients/molvu.png', accent: '#555555' },
  { slug: 'motorola', name: 'Motorola', logo: '/logos/clients/motorola.png', accent: '#0076a8' },
  { slug: 'new-era', name: 'New Era', logo: '/logos/clients/new-era.png', accent: '#111111' },
  {
    slug: 'oakland-mall',
    name: 'Oakland Mall',
    logo: '/logos/clients/oakland-mall.png',
    accent: '#333333',
  },
  { slug: 'pedialyte', name: 'Pedialyte', logo: '/logos/clients/pedialyte.png', accent: '#f37021' },
  {
    slug: 'quetzalteca',
    name: 'Quetzalteca',
    logo: '/logos/clients/quetzalteca.png',
    accent: '#6c1d1d',
  },
  { slug: 'shell', name: 'Shell', logo: '/logos/clients/shell.png', accent: '#fbce07' },
  { slug: 'zigi', name: 'Zigi', logo: '/logos/clients/zigi.png', accent: '#555555' },
  {
    slug: 'adrenaline-rush',
    name: 'Adrenaline Rush',
    logo: '/logos/clients/adrenaline-rush.png',
    accent: '#e2001a',
  },
  { slug: 'cantonesa', name: 'Cantonesa', logo: '/logos/clients/cantonesa.png', accent: '#a30000' },
  { slug: 'cayala', name: 'Cayalá', logo: '/logos/clients/cayala.png', accent: '#8a6d3b' },
  { slug: 'distefano', name: 'Distefano', logo: '/logos/clients/distefano.png', accent: '#111111' },
  {
    slug: 'grupo-uma',
    name: 'Grupo UMA',
    logo: '/logos/clients/grupo-uma.png',
    accent: '#1c355e',
  },
  { slug: 'jcdecaux', name: 'JCDecaux', logo: '/logos/clients/jcdecaux.png', accent: '#e2001a' },
  {
    slug: 'parque-las-americas',
    name: 'Parque Las Américas',
    logo: '/logos/clients/parque-las-americas.png',
    accent: '#004a99',
  },
  { slug: 'portales', name: 'Portales', logo: '/logos/clients/portales.png', accent: '#333333' },
  {
    slug: 'buffalo-wings',
    name: 'Buffalo Wings',
    logo: '/logos/clients/buffalo-wings.png',
    accent: '#f2a900',
  },
];
