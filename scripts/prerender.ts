import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  getDomainConceptCount,
  getPublishedConcepts,
  getPublishedDomains,
  getPublishedLearningPaths,
  getPublishedTimelines,
} from '../src/lib/content/repository.ts';
import { buildFullTitle, renderHeadTagsHtml, type SeoMetaConfig } from '../src/lib/seo/meta.ts';

const SITE_ORIGIN = (process.env.SITE_ORIGIN || 'https://knowverse.app').replace(/\/+$/, '');
const RAW_BASE = process.env.VITE_BASE_PATH || '/';
const BASE_PATH =
  RAW_BASE === '/'
    ? '/'
    : `${RAW_BASE.startsWith('/') ? RAW_BASE : `/${RAW_BASE}`}`.replace(/\/+$/, '') + '/';
const BASE_PREFIX = BASE_PATH === '/' ? '' : BASE_PATH.replace(/\/+$/, '');
const distDir = path.resolve(process.cwd(), 'dist');
const serverEntryPath = path.resolve(process.cwd(), 'dist-server/entry-server.js');

interface RouteSpec {
  route: string;
  outFile: string;
  meta: SeoMetaConfig;
  includeInSitemap: boolean;
}

function buildRoutes(): RouteSpec[] {
  const routes: RouteSpec[] = [
    {
      route: '/',
      outFile: 'index.html',
      includeInSitemap: true,
      meta: {
        title: 'Knowverse — The Universe of Human Knowledge',
        description:
          'Explore ideas, discover verified connections, and understand the world through an interactive knowledge graph, structured concept guides, learning paths, and timelines.',
        canonicalPath: '/',
      },
    },
    {
      route: '/universe',
      outFile: 'universe/index.html',
      includeInSitemap: true,
      meta: {
        title: 'Knowledge Universe — Interactive Graph',
        description:
          'Explore verified relationships across Technology, Mathematics, Science, Philosophy, Psychology, and History in Knowverse.',
        canonicalPath: '/universe',
      },
    },
    {
      route: '/domains',
      outFile: 'domains/index.html',
      includeInSitemap: true,
      meta: {
        title: 'Knowledge Domains',
        description:
          'Browse all ten Knowverse domains and see real published concept counts.',
        canonicalPath: '/domains',
      },
    },
    {
      route: '/paths',
      outFile: 'paths/index.html',
      includeInSitemap: true,
      meta: {
        title: 'Learning Paths',
        description:
          'Structured progressions linking reviewed concepts together with local progress tracking.',
        canonicalPath: '/paths',
      },
    },
    {
      route: '/discover',
      outFile: 'discover/index.html',
      includeInSitemap: false,
      meta: {
        title: 'Discover Something & Knowledge Challenges',
        description:
          'Random published concepts, connections, and untimed sourced knowledge challenges.',
        canonicalPath: '/discover',
        noindex: true,
      },
    },
    {
      route: '/search',
      outFile: 'search/index.html',
      includeInSitemap: false,
      meta: {
        title: 'Search Knowverse',
        description: 'Search published concepts, domains, people, timelines, and learning paths.',
        canonicalPath: '/search',
        noindex: true,
      },
    },
    {
      route: '/collections',
      outFile: 'collections/index.html',
      includeInSitemap: false,
      meta: {
        title: 'Saved & Collections',
        description: 'Your local browser bookmarks, custom collections, and reading history.',
        canonicalPath: '/collections',
        noindex: true,
      },
    },
    {
      route: '/about',
      outFile: 'about/index.html',
      includeInSitemap: true,
      meta: {
        title: 'About Knowverse',
        description: 'Mission, editorial principles, and local-first architecture of Knowverse.',
        canonicalPath: '/about',
      },
    },
    {
      route: '/sources',
      outFile: 'sources/index.html',
      includeInSitemap: true,
      meta: {
        title: 'Sources & Research Policy',
        description:
          'Knowverse editorial source hierarchy and complete registry of verified Tier A and Tier B references.',
        canonicalPath: '/sources',
      },
    },
    {
      route: '/privacy',
      outFile: 'privacy/index.html',
      includeInSitemap: true,
      meta: {
        title: 'Privacy Notice',
        description: 'Local-only storage and privacy-by-default notice for Knowverse.',
        canonicalPath: '/privacy',
      },
    },
    {
      route: '/terms',
      outFile: 'terms/index.html',
      includeInSitemap: true,
      meta: {
        title: 'Terms of Use',
        description: 'Terms of use and educational accuracy disclaimer for Knowverse.',
        canonicalPath: '/terms',
      },
    },
    {
      route: '/404',
      outFile: '404.html',
      includeInSitemap: false,
      meta: {
        title: 'Page Not Found',
        description: 'The requested Knowverse page could not be found.',
        canonicalPath: '/404',
        noindex: true,
      },
    },
  ];

  for (const d of getPublishedDomains()) {
    const count = getDomainConceptCount(d.id);
    routes.push({
      route: `/domains/${d.slug}`,
      outFile: `domains/${d.slug}/index.html`,
      includeInSitemap: count > 0,
      meta: {
        title: `${d.name} Domain`,
        description: d.description,
        canonicalPath: `/domains/${d.slug}`,
        noindex: count === 0,
      },
    });
  }

  for (const c of getPublishedConcepts()) {
    routes.push({
      route: `/concepts/${c.slug}`,
      outFile: `concepts/${c.slug}/index.html`,
      includeInSitemap: true,
      meta: {
        title: c.title,
        description: c.summary,
        canonicalPath: `/concepts/${c.slug}`,
        type: 'article',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: c.title,
          description: c.summary,
          dateModified: c.lastReviewed,
        },
      },
    });
  }

  for (const p of getPublishedLearningPaths()) {
    routes.push({
      route: `/paths/${p.slug}`,
      outFile: `paths/${p.slug}/index.html`,
      includeInSitemap: true,
      meta: {
        title: p.title,
        description: p.summary,
        canonicalPath: `/paths/${p.slug}`,
      },
    });
  }

  for (const t of getPublishedTimelines()) {
    routes.push({
      route: `/timeline/${t.slug}`,
      outFile: `timeline/${t.slug}/index.html`,
      includeInSitemap: true,
      meta: {
        title: t.title,
        description: t.introduction,
        canonicalPath: `/timeline/${t.slug}`,
      },
    });
  }

  return routes;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function generateOgSvg(title: string, subtitle: string, accent: string): string {
  const safeTitle = escapeXml(title.slice(0, 48));
  const safeSub = escapeXml(subtitle.slice(0, 86));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#080B12"/>
  <rect x="48" y="48" width="1104" height="534" rx="20" fill="#141C2B" stroke="#252D3D" stroke-width="2"/>
  <circle cx="1040" cy="180" r="88" fill="${accent}" fill-opacity="0.16"/>
  <circle cx="1040" cy="180" r="22" fill="${accent}"/>
  <circle cx="960" cy="260" r="10" fill="#61C8E8"/>
  <line x1="960" y1="260" x2="1040" y2="180" stroke="${accent}" stroke-width="2.5" stroke-opacity="0.65"/>
  <text x="96" y="140" fill="${accent}" font-family="IBM Plex Mono, monospace" font-size="22" letter-spacing="2">KNOWVERSE</text>
  <text x="96" y="290" fill="#F3F3F8" font-family="Space Grotesk, sans-serif" font-size="56" font-weight="700">${safeTitle}</text>
  <text x="96" y="365" fill="#929BAD" font-family="Inter, sans-serif" font-size="28">${safeSub}</text>
  <text x="96" y="510" fill="#C5CCDB" font-family="IBM Plex Mono, monospace" font-size="20">Explore ideas · Discover connections · Understand the world</text>
</svg>
`;
}

async function run() {
  const templatePath = path.join(distDir, 'index.html');
  const template = fs.readFileSync(templatePath, 'utf8');
  const ssrModule = (await import(pathToFileURL(serverEntryPath).href)) as {
    render: (url: string, basename?: string) => string;
  };

  const ogDir = path.join(distDir, 'og');
  fs.mkdirSync(ogDir, { recursive: true });
  fs.writeFileSync(
    path.join(ogDir, 'default.svg'),
    generateOgSvg('Knowverse', 'The Universe of Human Knowledge', '#9185F7'),
    'utf8',
  );

  for (const c of getPublishedConcepts()) {
    const dom = getPublishedDomains().find((d) => d.id === c.domainId);
    fs.writeFileSync(
      path.join(ogDir, `${c.slug}.svg`),
      generateOgSvg(c.title, dom ? `${dom.name} · ${c.difficulty}` : c.difficulty, dom?.color ?? '#9185F7'),
      'utf8',
    );
  }

  const routes = buildRoutes();
  const sitemapUrls: string[] = [];

  for (const item of routes) {
    const ogImage = item.route.startsWith('/concepts/')
      ? `/og/${item.route.replace('/concepts/', '')}.svg`
      : '/og/default.svg';
    const appHtml = ssrModule.render(item.route, BASE_PREFIX || undefined);
    const headTags = renderHeadTagsHtml(
      { ...item.meta, ogImage },
      { origin: SITE_ORIGIN, basePath: BASE_PATH },
    );
    const fullTitle = buildFullTitle(item.meta.title);

    let html = template
      .replace(/<title>.*?<\/title>/, `<title>${fullTitle}</title>`)
      .replace(
        /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/s,
        `<meta name="description" content="${item.meta.description.replace(/"/g, '&quot;')}" />`,
      )
      .replace('<!--ssr-head-->', headTags)
      .replace(
        '<div id="root"><!--ssr-outlet--></div>',
        `<div id="root" data-ssr-route="${item.route}">${appHtml}</div>`,
      );

    const outPath = path.join(distDir, item.outFile);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html, 'utf8');

    if (item.includeInSitemap) {
      sitemapUrls.push(`${SITE_ORIGIN}${BASE_PREFIX}${item.route}`);
    }
  }

  const today = '2026-12-29';
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
  .map(
    (u) => `  <url>
    <loc>${u}</loc>
    <lastmod>${today}</lastmod>
  </url>`,
  )
  .join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

  const robotsTxt = `User-agent: *
Allow: ${BASE_PATH}
Disallow: ${BASE_PREFIX}/search
Disallow: ${BASE_PREFIX}/collections

Sitemap: ${SITE_ORIGIN}${BASE_PREFIX}/sitemap.xml
`;
  fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf8');

  // Remove temporary server bundle after prerender
  fs.rmSync(path.resolve(process.cwd(), 'dist-server'), { recursive: true, force: true });

  console.log(`Prerendered ${routes.length} routes, sitemap.xml (${sitemapUrls.length} URLs), and robots.txt.`);
}

run().catch((err) => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
