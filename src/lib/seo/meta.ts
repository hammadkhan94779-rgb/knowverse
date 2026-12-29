export interface SeoMetaConfig {
  title: string;
  description: string;
  canonicalPath: string;
  noindex?: boolean;
  type?: 'website' | 'article';
  ogImage?: string;
  jsonLd?: Record<string, unknown>;
}

const DEFAULT_ORIGIN = 'https://knowverse.app';

export function buildFullTitle(title: string): string {
  return title.includes('Knowverse') ? title : `${title} | Knowverse`;
}

export function getCanonicalHref(canonicalPath: string): string {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : DEFAULT_ORIGIN;
  const clean = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
  return `${origin}${clean}`;
}

export function renderHeadTagsHtml(meta: SeoMetaConfig): string {
  const fullTitle = escapeHtml(buildFullTitle(meta.title));
  const desc = escapeHtml(meta.description);
  const canonical = escapeHtml(`${DEFAULT_ORIGIN}${meta.canonicalPath.startsWith('/') ? meta.canonicalPath : `/${meta.canonicalPath}`}`);
  const robots = meta.noindex ? 'noindex,nofollow' : 'index,follow';
  const ogType = meta.type ?? 'website';

  const parts = [
    `<meta name="robots" content="${robots}" />`,
    `<link rel="canonical" href="${canonical}" />`,
    `<meta property="og:title" content="${fullTitle}" />`,
    `<meta property="og:description" content="${desc}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:type" content="${ogType}" />`,
  ];

  if (meta.ogImage) {
    parts.push(`<meta property="og:image" content="${escapeHtml(`${DEFAULT_ORIGIN}${meta.ogImage}`)}" />`);
  }

  if (meta.jsonLd) {
    parts.push(
      `<script type="application/ld+json">${JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c')}</script>`,
    );
  }

  return parts.join('\n    ');
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
