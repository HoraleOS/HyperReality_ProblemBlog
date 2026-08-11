import type { Locale } from '../../i18n/types';
import { useTranslations } from '../../i18n/utils';
import { blogPostSeeds, type BlogPostImage } from '../../config/blogPosts';
import { CmsError } from '../../lib/errors';
import { logger } from '../../lib/logger';
import {
  estimateReadingMinutes,
  sanitizeArticleHtml,
  withHeadingAnchors,
  type ArticleHeading,
} from './sanitize';

export interface BlogPost {
  id: string;
  slug: string;
  url: string;
  path: string;
  title: string;
  excerpt: string;
  cover: BlogPostImage;
  tags: string[];
  categoryLabel: string;
  publishedAt: string;
  accent: string;
  locale: Locale;
}

export interface BlogArticle extends BlogPost {
  content: string;
  readingMinutes: number;
  headings: ArticleHeading[];
}

interface GetLatestPostsOptions {
  locale: Locale;
  limit?: number;
}

const ACCENTS = ['#f97316', '#10b981', '#d946ef', '#3b82f6'];
const LINKLESS_SOURCE_ANCHOR = /<a\b(?![^>]*\shref\s*=)[^>]*>/gi;
const WP_PER_PAGE = 50;
const WP_MAX_ATTEMPTS = 3;
const WP_RETRY_BASE_MS = 800;

export const BLOG_SEGMENT: Record<Locale, string> = {
  es: 'articulos',
  en: 'articles',
};

export const BLOG_PAGE_SIZE = 12;

export function blogPostPath(slug: string, locale: Locale): string {
  const path = `/${BLOG_SEGMENT[locale]}/${slug}`;
  return locale === 'es' ? path : `/${locale}${path}`;
}

export function blogArchivePath(locale: Locale, page = 1): string {
  const base = locale === 'es' ? `/${BLOG_SEGMENT[locale]}` : `/${locale}/${BLOG_SEGMENT[locale]}`;
  return page > 1 ? `${base}/${page}` : base;
}

function accentForSlug(slug: string): string {
  let hash = 0;
  for (let index = 0; index < slug.length; index += 1) {
    hash = (hash * 31 + slug.charCodeAt(index)) >>> 0;
  }
  return ACCENTS[hash % ACCENTS.length];
}

function sortByNewest<T extends { publishedAt: string }>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
}

function mockPosts(locale: Locale, limit: number): BlogPost[] {
  return sortByNewest(blogPostSeeds)
    .slice(0, limit)
    .map((seed) => ({
      id: seed.slug,
      slug: seed.slug,
      url: '#',
      path: blogPostPath(seed.slug, locale),
      title: seed.title[locale],
      excerpt: seed.excerpt[locale],
      cover: seed.cover,
      tags: seed.tags,
      categoryLabel: seed.categoryLabel[locale],
      publishedAt: seed.publishedAt,
      accent: accentForSlug(seed.slug),
      locale,
    }));
}

function mockArticles(locale: Locale, siteOrigin?: string): BlogArticle[] {
  const bodies = new Map(blogPostSeeds.map((seed) => [seed.slug, seed.body[locale]]));

  return mockPosts(locale, blogPostSeeds.length).map((post) => {
    const rawHtml = bodies.get(post.slug) ?? '';
    const { html, headings } = withHeadingAnchors(sanitizeArticleHtml(rawHtml, siteOrigin));

    return {
      ...post,
      content: html,
      readingMinutes: estimateReadingMinutes(rawHtml),
      headings,
    };
  });
}

interface WpRenderedText {
  rendered: string;
}

interface WpMediaSize {
  source_url?: string;
  width?: number;
  height?: number;
}

interface WpFeaturedMedia {
  source_url?: string;
  alt_text?: string;
  media_details?: {
    width?: number;
    height?: number;
    sizes?: Record<string, WpMediaSize>;
  };
}

const COVER_MAX_WIDTH = 1200;

function pickCover(media: WpFeaturedMedia | undefined): {
  url?: string;
  width?: number;
  height?: number;
  srcset?: string;
} {
  const sizes = Object.values(media?.media_details?.sizes ?? {}).filter(
    (size): size is Required<WpMediaSize> =>
      Boolean(size.source_url) && Boolean(size.width) && Boolean(size.height),
  );

  if (!sizes.length) {
    return {
      url: media?.source_url,
      width: media?.media_details?.width,
      height: media?.media_details?.height,
    };
  }

  const ordered = [...sizes].sort((a, b) => a.width - b.width);
  const usable = ordered.filter((size) => size.width >= 480);
  const chosen =
    usable.find((size) => size.width >= COVER_MAX_WIDTH) ??
    usable[usable.length - 1] ??
    ordered[ordered.length - 1];

  return {
    url: chosen.source_url,
    width: chosen.width,
    height: chosen.height,
    srcset: ordered
      .filter((size) => size.width >= 300)
      .map((size) => `${size.source_url} ${size.width}w`)
      .join(', '),
  };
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
  content?: WpRenderedText;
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

function mapWpPostToBlogPost(raw: WpRestPost, locale: Locale): BlogPost {
  const media = raw._embedded?.['wp:featuredmedia']?.[0];
  const cover = pickCover(media);
  const rttpgImage = raw.rttpg_featured_image_url?.large ?? raw.rttpg_featured_image_url?.full;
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
    path: blogPostPath(raw.slug, locale),
    title: stripHtml(raw.title.rendered),
    excerpt: stripHtml(raw.excerpt.rendered),
    cover: {
      url: cover.url ?? rttpgImage?.[0] ?? '/images/about-visual.png',
      alt: media?.alt_text ?? stripHtml(raw.title.rendered),
      width: cover.width ?? rttpgImage?.[1] ?? 1200,
      height: cover.height ?? rttpgImage?.[2] ?? 750,
      srcset: cover.srcset,
    },
    tags,
    categoryLabel,
    publishedAt: raw.date,
    accent: accentForSlug(raw.slug),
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

  const response = await requestWp(endpoint);
  const tags = (await response.json()) as WpRestTag[];
  return tags.find((tag) => tag.slug === locale)?.id;
}

function buildPostsEndpoint(
  baseUrl: string,
  localeTagId: number,
  perPage: number,
  page: number,
): URL {
  const endpoint = new URL('/wp-json/wp/v2/posts', baseUrl);
  endpoint.searchParams.set('_embed', 'true');
  endpoint.searchParams.set('tags', String(localeTagId));
  endpoint.searchParams.set('per_page', String(perPage));
  endpoint.searchParams.set('page', String(page));
  endpoint.searchParams.set('orderby', 'date');
  endpoint.searchParams.set('order', 'desc');
  return endpoint;
}

function isRetryable(status: number): boolean {
  return status === 408 || status === 429 || status >= 500;
}

export async function requestWp(endpoint: URL): Promise<Response> {
  const target = `${endpoint.pathname}${endpoint.search}`;
  let lastStatus = 0;

  for (let attempt = 1; attempt <= WP_MAX_ATTEMPTS; attempt += 1) {
    let response: Response;
    try {
      response = await fetch(endpoint, { headers: { Accept: 'application/json' } });
    } catch (error) {
      if (attempt === WP_MAX_ATTEMPTS) {
        throw new CmsError(
          `WordPress unreachable for ${target}: ${String(error)}`,
          'CMS_POSTS_UNREACHABLE',
          503,
        );
      }
      await new Promise((resolve) => setTimeout(resolve, WP_RETRY_BASE_MS * attempt));
      continue;
    }

    if (response.ok) return response;

    lastStatus = response.status;
    if (!isRetryable(response.status) || attempt === WP_MAX_ATTEMPTS) break;

    logger.warn(
      `CMS: WordPress responded ${response.status} for ${target}, retrying (${attempt}/${WP_MAX_ATTEMPTS})`,
    );
    await new Promise((resolve) => setTimeout(resolve, WP_RETRY_BASE_MS * attempt));
  }

  throw new CmsError(
    `WordPress responded ${lastStatus} for ${target}`,
    'CMS_POSTS_UNAVAILABLE',
    lastStatus,
  );
}

async function fetchWpPage(endpoint: URL): Promise<{ posts: WpRestPost[]; totalPages: number }> {
  const response = await requestWp(endpoint);

  return {
    posts: (await response.json()) as WpRestPost[],
    totalPages: Number(response.headers.get('x-wp-totalpages') ?? '1') || 1,
  };
}

async function fetchWpPosts(baseUrl: string, locale: Locale, limit: number): Promise<BlogPost[]> {
  const localeTagId = await fetchLocaleTagId(baseUrl, locale);
  if (!localeTagId) return [];

  const { posts } = await fetchWpPage(buildPostsEndpoint(baseUrl, localeTagId, limit, 1));
  return posts
    .filter((post) => postLocale(post) === locale)
    .slice(0, limit)
    .map((post) => mapWpPostToBlogPost(post, locale));
}

async function fetchAllWpPosts(baseUrl: string, locale: Locale): Promise<WpRestPost[]> {
  const localeTagId = await fetchLocaleTagId(baseUrl, locale);
  if (!localeTagId) {
    throw new CmsError(
      `WordPress has no language tag for "${locale}"`,
      'CMS_LOCALE_TAG_MISSING',
      404,
    );
  }

  const first = await fetchWpPage(buildPostsEndpoint(baseUrl, localeTagId, WP_PER_PAGE, 1));
  const collected = [...first.posts];

  for (let page = 2; page <= first.totalPages; page += 1) {
    const next = await fetchWpPage(buildPostsEndpoint(baseUrl, localeTagId, WP_PER_PAGE, page));
    collected.push(...next.posts);
  }

  return collected.filter((post) => postLocale(post) === locale);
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
    throw error;
  }
}

const rawPostsCache = new Map<Locale, Promise<WpRestPost[]>>();

function allWpPosts(baseUrl: string, locale: Locale): Promise<WpRestPost[]> {
  const cached = rawPostsCache.get(locale);
  if (cached) return cached;

  const pending = fetchAllWpPosts(baseUrl, locale).catch((error: unknown) => {
    rawPostsCache.delete(locale);
    throw error;
  });

  rawPostsCache.set(locale, pending);
  return pending;
}

export async function getAllPosts(locale: Locale): Promise<BlogPost[]> {
  const baseUrl = import.meta.env.WP_API_URL;

  if (!baseUrl) {
    return sortByNewest(mockPosts(locale, blogPostSeeds.length));
  }

  const raw = await allWpPosts(baseUrl, locale);
  return sortByNewest(raw.map((post) => mapWpPostToBlogPost(post, locale)));
}

export async function getAllArticles(locale: Locale): Promise<BlogArticle[]> {
  const baseUrl = import.meta.env.WP_API_URL;
  const siteOrigin = import.meta.env.SITE_URL;

  if (!baseUrl) {
    return mockArticles(locale, siteOrigin);
  }

  const raw = await allWpPosts(baseUrl, locale);

  return sortByNewest(
    raw.map((post) => {
      const rawHtml = post.content?.rendered ?? '';
      const linkless = (rawHtml.match(LINKLESS_SOURCE_ANCHOR) ?? []).length;
      if (linkless > 0) {
        logger.warn(`CMS: ${post.slug} publica ${linkless} enlaces sin destino en WordPress`);
      }

      const { html, headings } = withHeadingAnchors(sanitizeArticleHtml(rawHtml, siteOrigin));

      return {
        ...mapWpPostToBlogPost(post, locale),
        content: html,
        readingMinutes: estimateReadingMinutes(rawHtml),
        headings,
      };
    }),
  );
}
