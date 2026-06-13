export interface TranslationSchema {
  common: {
    title: string;
    description: string;
  };
  navigation: {
    home: string;
    services: string;
    projects: string;
    contact: string;
  };
  hero: {
    title: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  errors: {
    generic: string;
    notFound: string;
  };
}

export type Locale = "es" | "en";
