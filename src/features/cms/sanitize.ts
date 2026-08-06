import sanitizeHtml from 'sanitize-html';

const ALLOWED_TAGS = [
  'p',
  'h2',
  'h3',
  'h4',
  'ul',
  'ol',
  'li',
  'blockquote',
  'strong',
  'em',
  'b',
  'i',
  'u',
  's',
  'sub',
  'sup',
  'small',
  'mark',
  'del',
  'ins',
  'a',
  'img',
  'figure',
  'figcaption',
  'code',
  'pre',
  'br',
  'hr',
  'table',
  'caption',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'video',
  'source',
];

const EMPTY_BLOCK = /<(p|li|h2|h3|h4|figcaption|blockquote)>\s*(?:<br\s*\/?>|&nbsp;|\s)*<\/\1>/gi;
const EMPTY_INLINE =
  /<(b|i|em|strong|u|s|small|mark|sub|sup|code)>\s*(?:<br\s*\/?>|&nbsp;|\s)*<\/\1>/gi;
const LINKLESS_ANCHOR = /<a>([\s\S]*?)<\/a>/gi;

function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

function siteHome(siteOrigin?: string): { host: string; href: string } {
  if (!siteOrigin) return { host: '', href: '' };

  try {
    const url = new URL('/', siteOrigin);
    return { host: url.host, href: url.href };
  } catch {
    return { host: '', href: '' };
  }
}

export function sanitizeArticleHtml(html: string, siteOrigin?: string): string {
  if (!html) return '';

  const clean = sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'width', 'height', 'loading', 'decoding', 'srcset', 'sizes'],
      video: [
        'src',
        'poster',
        'width',
        'height',
        'controls',
        'loop',
        'muted',
        'playsinline',
        'preload',
      ],
      source: ['src', 'type'],
      th: ['colspan', 'rowspan', 'scope'],
      td: ['colspan', 'rowspan'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesAppliedToAttributes: ['href', 'src'],
    allowProtocolRelative: false,
    nonTextTags: ['script', 'style', 'textarea', 'noscript', 'iframe', 'object', 'embed'],
    transformTags: {
      h1: 'h2',
      h5: 'h4',
      h6: 'h4',
      a: (tagName, attribs) => {
        const href = attribs.href ?? '';
        const external = isExternal(href) && !(siteOrigin && href.startsWith(siteOrigin));

        return {
          tagName,
          attribs: {
            ...(href ? { href } : {}),
            ...(attribs.title ? { title: attribs.title } : {}),
            ...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {}),
          },
        };
      },
      img: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          loading: 'lazy',
          decoding: 'async',
        },
      }),
      video: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          controls: 'controls',
          preload: 'none',
          playsinline: 'playsinline',
        },
      }),
    },
  });

  const home = siteHome(siteOrigin);

  let result = clean;
  let previous = '';
  while (result !== previous) {
    previous = result;
    result = result
      .replace(LINKLESS_ANCHOR, (_match, inner: string) => {
        const text = inner.replace(/<[^>]*>/g, '');
        return home.host && text.includes(home.host)
          ? `<a href="${home.href}">${inner}</a>`
          : inner;
      })
      .replace(EMPTY_INLINE, '')
      .replace(EMPTY_BLOCK, '');
  }

  return result.trim();
}

export interface ArticleHeading {
  id: string;
  text: string;
}

const HEADING_MAX_CHARS = 90;

function slugifyHeading(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function truncate(value: string): string {
  if (value.length <= HEADING_MAX_CHARS) return value;
  return `${value.slice(0, HEADING_MAX_CHARS).replace(/\s+\S*$/, '')}…`;
}

export function withHeadingAnchors(html: string): {
  html: string;
  headings: ArticleHeading[];
} {
  const headings: ArticleHeading[] = [];
  const used = new Map<string, number>();

  const withAnchors = html.replace(/<h2>([\s\S]*?)<\/h2>/gi, (match, inner: string) => {
    const text = inner
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!text) return match;

    const base = slugifyHeading(text) || 'seccion';
    const seen = used.get(base) ?? 0;
    used.set(base, seen + 1);
    const id = seen === 0 ? base : `${base}-${seen + 1}`;

    headings.push({ id, text: truncate(text) });
    return `<h2 id="${id}">${inner}</h2>`;
  });

  return { html: withAnchors, headings };
}

export function estimateReadingMinutes(html: string): number {
  const words = sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} })
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.round(words / 200));
}
