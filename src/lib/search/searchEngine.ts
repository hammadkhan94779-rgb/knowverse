import {
  getPublishedConcepts,
  getPublishedDomains,
  getPublishedLearningPaths,
  getPublishedTimelines,
} from '../content/repository';

export type SearchResultType = 'concept' | 'domain' | 'person' | 'timeline' | 'path';

export interface SearchItem {
  id: string;
  type: SearchResultType;
  title: string;
  summary: string;
  href: string;
  domainId?: string;
  domainName?: string;
  domainColor?: string;
  tags: string[];
}

export interface SearchQueryOptions {
  query: string;
  domainId?: string;
  type?: SearchResultType | 'all';
  limit?: number;
}

let cachedIndex: SearchItem[] | null = null;

export function buildSearchIndex(): SearchItem[] {
  if (cachedIndex) return cachedIndex;

  const domains = getPublishedDomains();
  const domainMap = new Map(domains.map((d) => [d.id, d]));
  const items: SearchItem[] = [];

  for (const d of domains) {
    items.push({
      id: `domain:${d.id}`,
      type: 'domain',
      title: d.name,
      summary: d.description,
      href: `/domains/${d.slug}`,
      domainId: d.id,
      domainName: d.name,
      domainColor: d.color,
      tags: d.subdomains.map((s) => s.name),
    });
  }

  const peopleIndex = new Map<string, { name: string; concepts: string[]; firstSlug: string; domainId?: string; domainColor?: string }>();

  for (const c of getPublishedConcepts()) {
    const dom = domainMap.get(c.domainId);
    items.push({
      id: `concept:${c.id}`,
      type: 'concept',
      title: c.title,
      summary: c.summary,
      href: `/concepts/${c.slug}`,
      domainId: c.domainId,
      domainName: dom?.name,
      domainColor: dom?.color,
      tags: [...c.tags, ...(c.relatedPeople ?? [])],
    });

    for (const person of c.relatedPeople ?? []) {
      const existing = peopleIndex.get(person);
      if (existing) {
        existing.concepts.push(c.title);
      } else {
        peopleIndex.set(person, {
          name: person,
          concepts: [c.title],
          firstSlug: c.slug,
          domainId: c.domainId,
          domainColor: dom?.color,
        });
      }
    }
  }

  for (const person of peopleIndex.values()) {
    items.push({
      id: `person:${person.name.toLowerCase().replace(/\s+/g, '-')}`,
      type: 'person',
      title: person.name,
      summary: `Referenced in: ${person.concepts.join(', ')}`,
      href: `/concepts/${person.firstSlug}`,
      domainId: person.domainId,
      domainName: 'Historical / Research Figure',
      domainColor: person.domainColor ?? '#B2A9FF',
      tags: person.concepts,
    });
  }

  for (const p of getPublishedLearningPaths()) {
    items.push({
      id: `path:${p.id}`,
      type: 'path',
      title: p.title,
      summary: p.summary,
      href: `/paths/${p.slug}`,
      domainName: 'Learning Path',
      domainColor: '#62C6A5',
      tags: p.objectives,
    });
  }

  for (const t of getPublishedTimelines()) {
    for (const e of t.entries) {
      items.push({
        id: `timeline:${e.id}`,
        type: 'timeline',
        title: `${e.dateLabel} — ${e.title}`,
        summary: e.explanation,
        href: `/timeline/${t.slug}#${e.id}`,
        domainName: `Timeline · ${t.title}`,
        domainColor: '#DB8B86',
        tags: [e.dateLabel, e.dateKind],
      });
    }
  }

  cachedIndex = items;
  return items;
}

function scoreItem(item: SearchItem, q: string, terms: string[]): number {
  const titleLower = item.title.toLowerCase();
  const summaryLower = item.summary.toLowerCase();
  const tagsLower = item.tags.map((t) => t.toLowerCase());

  if (titleLower === q) return 120;
  let score = 0;

  if (titleLower.startsWith(q)) score += 80;
  else if (titleLower.includes(q)) score += 55;

  if (tagsLower.some((t) => t === q)) score += 45;
  else if (tagsLower.some((t) => t.includes(q))) score += 28;

  if (summaryLower.includes(q)) score += 18;

  // Multi-term matching
  if (terms.length > 1) {
    let matchedTerms = 0;
    for (const term of terms) {
      const inTitle = titleLower.includes(term);
      const inTag = tagsLower.some((t) => t.includes(term));
      const inSummary = summaryLower.includes(term);
      if (inTitle || inTag || inSummary) {
        matchedTerms += 1;
        if (inTitle) score += 20;
        else if (inTag) score += 10;
        else score += 5;
      }
    }
    if (matchedTerms < terms.length) return 0;
  }

  // Slight boost for concepts so core reading pages surface clearly
  if (score > 0 && item.type === 'concept') score += 8;

  return score;
}

export function searchKnowledge(options: SearchQueryOptions): SearchItem[] {
  const index = buildSearchIndex();
  const q = options.query.trim().toLowerCase();
  const terms = q.split(/\s+/).filter(Boolean);

  const filtered = index.filter((item) => {
    if (options.type && options.type !== 'all' && item.type !== options.type) return false;
    if (options.domainId && options.domainId !== 'all' && item.domainId !== options.domainId) {
      return false;
    }
    return true;
  });

  if (!q) {
    return filtered.slice(0, options.limit ?? 30);
  }

  const scored: { item: SearchItem; score: number }[] = [];
  for (const item of filtered) {
    const score = scoreItem(item, q, terms);
    if (score > 0) scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));
  return scored.slice(0, options.limit ?? 40).map((s) => s.item);
}
