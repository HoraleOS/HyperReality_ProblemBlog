export interface TranslationSchema {
  common: {
    title: string;
    description: string;
  };
  navigation: {
    home: string;
    services: string;
    cases: string;
    technology: string;
    about: string;
    problem: string;
    products: string;
    portfolio: string;
    process: string;
    clients: string;
    blog: string;
    contact: string;
  };
  hero: {
    label: string;
    headlinePrefix: string;
    headlineAccentFirst: string;
    headlineConnector: string;
    headlineAccent2: string;
    headlineMid: string;
    headlineAccent3: string;
    subtitle: string;
    cta: string;
    scrollHint: string;
    readyLine1: string;
    readyLine2: string;
  };
  about: {
    label: string;
    titleLine1: string;
    titleLine2: string;
    paragraph1: string;
    paragraph2: string;
    tag1: string;
    tag2: string;
    tag3: string;
    tag4: string;
    imageAlt: string;
  };
  problem: {
    label: string;
    paragraph1: string;
    paragraph2: string;
    statementLead: string;
    statementAccent: string;
  };
  products: {
    label: string;
    title1: string;
    title2: string;
    dragHint: string;
    seeMore: string;
  };
  process: {
    label: string;
    title1: string;
    title2: string;
    intro: string;
    insight: string;
    steps: {
      number: string;
      title: string;
      description: string;
    }[];
    techCard: {
      title1: string;
      title2: string;
      items: string[];
      footer: string;
      link: string;
    };
  };
  blog: {
    label: string;
    title1: string;
    title2: string;
    readMore: string;
    openInNewTab: string;
    tagsLabel: string;
    tagContent3d: string;
    empty: string;
    viewAll: string;
    archive: {
      metaTitle: string;
      metaDescription: string;
      title1: string;
      title2: string;
      intro: string;
      countLabel: string;
      paginationLabel: string;
      previous: string;
      next: string;
      pageLabel: string;
      ofLabel: string;
    };
    article: {
      publishedOn: string;
      readingTime: string;
      tableOfContents: string;
      tableOfContentsNav: string;
      share: string;
      shareOn: string;
      contactCta: string;
      back: string;
      coverAlt: string;
    };
  };
  contact: {
    label: string;
    formTitle: string;
    title: string;
    subtitle: string;
    fields: {
      name: {
        label: string;
        placeholder: string;
        error: string;
      };
      email: {
        label: string;
        placeholder: string;
        error: string;
      };
      source: {
        label: string;
        placeholder: string;
        error: string;
      };
      message: {
        label: string;
        placeholder: string;
        error: string;
      };
    };
    button: string;
    pending: string;
    success: string;
    error: string;
    benefits: string[];
  };
  footer: {
    headline: string[];
    cta: string;
    home: string;
    officesLabel: string;
    emailLabel: string;
    phoneLabel: string;
    tagline: string;
    rights: string;
    socialsAriaLabel: string;
  };
  highlights: {
    titleLead: string;
    titleAccent: string;
    seeMore: string;
    items: {
      'agencias-marketing': string;
      salud: string;
      'consumo-masivo': string;
      automotriz: string;
      'educacion-universidades': string;
      'moda-lujo-ropa': string;
      'turismo-realestate-ciudad': string;
      industrial: string;
    };
  };
  clients: {
    titleLead: string;
    titleAccent: string;
    subtitle: string;
  };
  errors: {
    generic: string;
    notFound: string;
  };
}

export type Locale = 'es' | 'en';

export type HighlightSlug = keyof TranslationSchema['highlights']['items'];
