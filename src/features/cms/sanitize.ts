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
  'a',
  'img',
  'figure',
  'figcaption',
  'code',
  'pre',
  'br',
  'hr',
];

const EMPTY_BLOCK = /<(p|li|h2|h3|h4|figcaption|blockquote)>\s*(?:<br\s*\/?>|&nbsp;|\s)*<\/\1>/gi;

function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

export function sanitizeArticleHtml(html: string, siteOrigin?: string): string {
  if (!html) return '';

  const clean = sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'width', 'height', 'loading', 'decoding', 'srcset', 'sizes'],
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
    },
  });

  let result = clean;
  let previous = '';
  while (result !== previous) {
    previous = result;
    result = result.replace(EMPTY_BLOCK, '');
  }

  return result.trim();
}

export function estimateReadingMinutes(html: string): number {
  const words = sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} })
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.round(words / 200));
}
