export interface TranslationSchema {
  common: {
    title: string;
    description: string;
  };
  navigation: {
    services: string;
    cases: string;
    technology: string;
    about: string;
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
  };
  errors: {
    generic: string;
    notFound: string;
  };
}

export type Locale = "es" | "en";
