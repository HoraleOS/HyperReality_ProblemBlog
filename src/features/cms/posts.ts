import type { Locale } from '../../i18n/types';
import { useTranslations } from '../../i18n/utils';
import { blogPostSeeds, type BlogPostImage } from '../../config/blogPosts';
import { logger } from '../../lib/logger';

export interface BlogPost {
  id: string;
  slug: string;
  url: string;
  title: string;
  excerpt: string;
  cover: BlogPostImage;
  tags: string[];
  categoryLabel: string;
  publishedAt: string;
  accent: string;
  locale: Locale;
}

interface GetLatestPostsOptions {
  locale: Locale;
  limit?: number;
}

const ACCENTS = ['#f97316', '#10b981', '#d946ef', '#3b82f6'];

function accentForIndex(index: number): string {
  return ACCENTS[index % ACCENTS.length];
}

function sortByNewest<T extends { publishedAt: string }>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
}

function mockPosts(locale: Locale, limit: number): BlogPost[] {
  return sortByNewest(blogPostSeeds)
    .slice(0, limit)
    .map((seed, index) => ({
      id: seed.slug,
      slug: seed.slug,
      url: '#',
      title: seed.title[locale],
      excerpt: seed.excerpt[locale],
      cover: seed.cover,
      tags: seed.tags,
      categoryLabel: seed.categoryLabel[locale],
      publishedAt: seed.publishedAt,
      accent: accentForIndex(index),
      locale,
    }));
}

interface WpRenderedText {
  rendered: string;
}

interface WpFeaturedMedia {
  source_url?: string;
  alt_text?: string;
  media_details?: { width?: number; height?: number };
}

interface WpTerm {
  name: string;
  slug: string;
  taxonomy?: string;
}

interface WpRestTag {
  id: number;
  slug: string;
}

interface WpRestPost {
  id: number;
  slug: string;
  link: string;
  date: string;
  title: WpRenderedText;
  excerpt: WpRenderedText;
  rttpg_featured_image_url?: Record<string, [string, number, number, boolean]>;
  _embedded?: {
    'wp:featuredmedia'?: WpFeaturedMedia[];
    'wp:term'?: WpTerm[][];
  };
}

function stripHtml(value: string): string {
  return value
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#8217;/g, '’')
    .replace(/&#8216;/g, '‘')
    .replace(/&#8220;/g, '“')
    .replace(/&#8221;/g, '”')
    .replace(/&hellip;/g, '…')
    .replace(/\s+/g, ' ')
    .trim();
}

function mapWpPostToBlogPost(raw: WpRestPost, index: number, locale: Locale): BlogPost {
  const media = raw._embedded?.['wp:featuredmedia']?.[0];
  const rttpgImage = raw.rttpg_featured_image_url?.full ?? raw.rttpg_featured_image_url?.large;
  const terms = (raw._embedded?.['wp:term'] ?? []).flat();
  const { tagContent3d } = useTranslations(locale).blog;
  const tags = terms
    .filter((term) => term.taxonomy === 'post_tag' && term.slug !== 'en' && term.slug !== 'es')
    .map((term) => (term.slug === 'contenido-3d' ? tagContent3d : term.name))
    .slice(0, 4);
  const categoryLabel = terms.find((term) => term.taxonomy === 'category')?.name ?? 'Blog Post';

  return {
    id: String(raw.id),
    slug: raw.slug,
    url: raw.link,
    title: stripHtml(raw.title.rendered),
    excerpt: stripHtml(raw.excerpt.rendered),
    cover: {
      url: rttpgImage?.[0] ?? media?.source_url ?? '/images/about-visual.png',
      alt: media?.alt_text ?? stripHtml(raw.title.rendered),
      width: rttpgImage?.[1] ?? media?.media_details?.width ?? 1200,
      height: rttpgImage?.[2] ?? media?.media_details?.height ?? 750,
    },
    tags,
    categoryLabel,
    publishedAt: raw.date,
    accent: accentForIndex(index),
    locale,
  };
}

function postLocale(post: WpRestPost): Locale | undefined {
  const localeTags = (post._embedded?.['wp:term'] ?? [])
    .flat()
    .filter((term) => term.taxonomy === 'post_tag')
    .map((term) => term.slug)
    .filter((slug): slug is Locale => slug === 'en' || slug === 'es');

  return localeTags.length === 1 ? localeTags[0] : undefined;
}

async function fetchLocaleTagId(baseUrl: string, locale: Locale): Promise<number | undefined> {
  const endpoint = new URL('/wp-json/wp/v2/tags', baseUrl);
  endpoint.searchParams.set('slug', locale);
  endpoint.searchParams.set('per_page', '1');

  const response = await fetch(endpoint, { headers: { Accept: 'application/json' } });
  if (!response.ok) {
    throw new Error(`WordPress tags responded ${response.status}`);
  }

  const tags = (await response.json()) as WpRestTag[];
  return tags.find((tag) => tag.slug === locale)?.id;
}

async function fetchWpPosts(baseUrl: string, locale: Locale, limit: number): Promise<BlogPost[]> {
  const localeTagId = await fetchLocaleTagId(baseUrl, locale);
  if (!localeTagId) return [];

  const endpoint = new URL('/wp-json/wp/v2/posts', baseUrl);
  endpoint.searchParams.set('_embed', 'true');
  endpoint.searchParams.set('tags', String(localeTagId));
  endpoint.searchParams.set('per_page', String(limit));
  endpoint.searchParams.set('orderby', 'date');
  endpoint.searchParams.set('order', 'desc');

  const response = await fetch(endpoint, { headers: { Accept: 'application/json' } });
  if (!response.ok) {
    throw new Error(`WordPress responded ${response.status}`);
  }

  const raw = (await response.json()) as WpRestPost[];
  const localized = raw.filter((post) => postLocale(post) === locale);
  return localized.slice(0, limit).map((post, index) => mapWpPostToBlogPost(post, index, locale));
}

export async function getLatestPosts({
  locale,
  limit = 4,
}: GetLatestPostsOptions): Promise<BlogPost[]> {
  const baseUrl = import.meta.env.WP_API_URL;

  if (!baseUrl) {
    return mockPosts(locale, limit);
  }

  try {
    return await fetchWpPosts(baseUrl, locale, limit);
  } catch (error) {
    logger.error('CMS: Failed to fetch latest blog posts', error);
    return [];
  }
}
