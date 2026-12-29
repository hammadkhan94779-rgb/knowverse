export interface SeoMetaConfig {
  title: string;
  description: string;
  canonicalPath: string;
  noindex?: boolean;
  type?: 'website' | 'article';
  ogImage?: string;
  jsonLd?: Record<string, unknown>;
}

export interface HeadRenderOptions {
  origin?: string;
  basePath?: string;
}

const DEFAULT_ORIGIN = 'https://knowverse.app';

export function normalizeBasePath(basePath = '/'): string {
  if (!basePath || basePath === '/') return '';
  const withLeading = basePath.startsWith('/') ? basePath : `/${basePath}`;
  return withLeading.replace(/\/+$/, '');
}

export function buildFullTitle(title: string): string {
  return title.includes('Knowverse') ? title : `${title} | Knowverse`;
}

export function getCanonicalHref(canonicalPath: string): string {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : DEFAULT_ORIGIN;
  const basePrefix = normalizeBasePath(import.meta.env?.BASE_URL ?? '/');
  const clean = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
  return `${origin}${basePrefix}${clean}`;
}

export function renderHeadTagsHtml(meta: SeoMetaConfig, options?: HeadRenderOptions): string {
  const origin = (options?.origin ?? DEFAULT_ORIGIN).replace(/\/+$/, '');
  const basePrefix = normalizeBasePath(options?.basePath ?? '/');
  const fullTitle = escapeHtml(buildFullTitle(meta.title));
  const desc = escapeHtml(meta.description);
  const cleanPath = meta.canonicalPath.startsWith('/') ? meta.canonicalPath : `/${meta.canonicalPath}`;
  const canonical = escapeHtml(`${origin}${basePrefix}${cleanPath}`);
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
    const cleanOg = meta.ogImage.startsWith('/') ? meta.ogImage : `/${meta.ogImage}`;
    parts.push(`<meta property="og:image" content="${escapeHtml(`${origin}${basePrefix}${cleanOg}`)}" />`);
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
