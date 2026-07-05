import { siteConfig } from '../../config/site';

interface OpenGraphOptions {
  title: string;
  description: string;
  url: string;
  ogImage?: string;
}

export function buildMetaTags(options: OpenGraphOptions) {
  return {
    title: `${options.title} | ${siteConfig.name}`,
    description: options.description || siteConfig.description,
    canonical: options.url,
    openGraph: {
      basic: {
        title: options.title,
        type: 'website',
        image: options.ogImage || siteConfig.ogImage,
        url: options.url,
      },
    },
    twitter: {
      card: 'summary_large_image',
      title: options.title,
      description: options.description,
    },
  };
}
