import { useEffect } from 'react';
import { buildFullTitle, getCanonicalHref, type SeoMetaConfig } from '../../lib/seo/meta';

export const SeoHead: React.FC<SeoMetaConfig> = ({
  title,
  description,
  canonicalPath,
  noindex = false,
  type = 'website',
  jsonLd,
}) => {
  useEffect(() => {
    const fullTitle = buildFullTitle(title);
    document.title = fullTitle;

    const setMeta = (selector: string, attrs: Record<string, string>) => {
      let el = document.head.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        document.head.appendChild(el);
      }
      for (const [k, v] of Object.entries(attrs)) {
        el.setAttribute(k, v);
      }
    };

    const canonicalHref = getCanonicalHref(canonicalPath);
    setMeta('meta[name="description"]', { name: 'description', content: description });
    setMeta('meta[name="robots"]', { name: 'robots', content: noindex ? 'noindex,nofollow' : 'index,follow' });
    setMeta('meta[property="og:title"]', { property: 'og:title', content: fullTitle });
    setMeta('meta[property="og:description"]', { property: 'og:description', content: description });
    setMeta('meta[property="og:url"]', { property: 'og:url', content: canonicalHref });
    setMeta('meta[property="og:type"]', { property: 'og:type', content: type });

    let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', canonicalHref);

    const existingLd = document.getElementById('knowverse-jsonld');
    if (jsonLd) {
      const script = existingLd ?? document.createElement('script');
      script.id = 'knowverse-jsonld';
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(jsonLd);
      if (!existingLd) document.head.appendChild(script);
    } else if (existingLd) {
      existingLd.remove();
    }
  }, [title, description, canonicalPath, noindex, type, jsonLd]);

  return null;
};
