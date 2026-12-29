import domainsRaw from '../../data/domains.json';
import sourcesRaw from '../../data/sources.json';
import conceptsRaw from '../../data/concepts.json';
import relationshipsRaw from '../../data/relationships.json';
import learningPathsRaw from '../../data/learningPaths.json';
import timelinesRaw from '../../data/timelines.json';
import challengesRaw from '../../data/challenges.json';
import type {
  Challenge,
  KnowledgeConcept,
  KnowledgeDomain,
  KnowledgeRelationship,
  KnowledgeSource,
  LearningPath,
  Timeline,
} from '../../types/knowledge';

// Published-only public data access layer (draft/review content never leaks into public routes or graphs)
const allDomains = domainsRaw as KnowledgeDomain[];
const allSources = sourcesRaw as KnowledgeSource[];
const allConcepts = conceptsRaw as KnowledgeConcept[];
const allRelationships = relationshipsRaw as KnowledgeRelationship[];
const allLearningPaths = learningPathsRaw as LearningPath[];
const allTimelines = timelinesRaw as Timeline[];
const allChallenges = challengesRaw as Challenge[];

const publishedDomains = allDomains.filter((d) => d.status === 'published');
const publishedConcepts = allConcepts.filter((c) => c.status === 'published');
const publishedConceptIdSet = new Set(publishedConcepts.map((c) => c.id));

const publishedRelationships = allRelationships.filter(
  (r) =>
    r.status === 'published' &&
    publishedConceptIdSet.has(r.sourceConceptId) &&
    publishedConceptIdSet.has(r.targetConceptId),
);

const publishedPaths = allLearningPaths.filter((p) => p.status === 'published');
const publishedTimelines = allTimelines.filter((t) => t.status === 'published');

const domainById = new Map(publishedDomains.map((d) => [d.id, d]));
const domainBySlug = new Map(publishedDomains.map((d) => [d.slug, d]));
const conceptById = new Map(publishedConcepts.map((c) => [c.id, c]));
const conceptBySlug = new Map(publishedConcepts.map((c) => [c.slug, c]));
const sourceById = new Map(allSources.map((s) => [s.id, s]));

export function getPublishedDomains(): KnowledgeDomain[] {
  return publishedDomains;
}

export function getDomainBySlug(slug: string): KnowledgeDomain | undefined {
  return domainBySlug.get(slug);
}

export function getDomainById(id: string): KnowledgeDomain | undefined {
  return domainById.get(id);
}

export function getPublishedConcepts(): KnowledgeConcept[] {
  return publishedConcepts;
}

export function getConceptBySlug(slug: string): KnowledgeConcept | undefined {
  return conceptBySlug.get(slug);
}

export function getConceptById(id: string): KnowledgeConcept | undefined {
  return conceptById.get(id);
}

export function getConceptsByDomain(domainId: string): KnowledgeConcept[] {
  return publishedConcepts.filter((c) => c.domainId === domainId);
}

export function getDomainConceptCount(domainId: string): number {
  return publishedConcepts.reduce((acc, c) => (c.domainId === domainId ? acc + 1 : acc), 0);
}

export function getPublishedRelationships(): KnowledgeRelationship[] {
  return publishedRelationships;
}

export function getFeaturedRelationships(): KnowledgeRelationship[] {
  return publishedRelationships.filter((r) => r.featured);
}

export function getRelationshipsForConcept(conceptId: string): {
  outgoing: KnowledgeRelationship[];
  incoming: KnowledgeRelationship[];
  all: KnowledgeRelationship[];
} {
  const outgoing = publishedRelationships.filter((r) => r.sourceConceptId === conceptId);
  const incoming = publishedRelationships.filter((r) => r.targetConceptId === conceptId);
  return { outgoing, incoming, all: [...outgoing, ...incoming] };
}

export function getCrossDomainRelationshipsForDomain(domainId: string): KnowledgeRelationship[] {
  return publishedRelationships.filter((r) => {
    const src = conceptById.get(r.sourceConceptId);
    const tgt = conceptById.get(r.targetConceptId);
    if (!src || !tgt) return false;
    return (src.domainId === domainId) !== (tgt.domainId === domainId);
  });
}

export function getPublishedLearningPaths(): LearningPath[] {
  return publishedPaths;
}

export function getLearningPathBySlug(slug: string): LearningPath | undefined {
  return publishedPaths.find((p) => p.slug === slug);
}

export function getPublishedTimelines(): Timeline[] {
  return publishedTimelines;
}

export function getTimelineBySlug(slug: string): Timeline | undefined {
  return publishedTimelines.find((t) => t.slug === slug);
}

export function getAllSources(): KnowledgeSource[] {
  return allSources;
}

export function getSourceById(id: string): KnowledgeSource | undefined {
  return sourceById.get(id);
}

export function getChallenges(): Challenge[] {
  return allChallenges;
}

export function getContentStats() {
  const activeDomainIds = new Set(publishedConcepts.map((c) => c.domainId));
  return {
    totalDomains: publishedDomains.length,
    activeDomains: activeDomainIds.size,
    concepts: publishedConcepts.length,
    relationships: publishedRelationships.length,
    learningPaths: publishedPaths.length,
    timelines: publishedTimelines.length,
    sources: allSources.length,
    challenges: allChallenges.length,
  };
}

export interface DiscoveryPick {
  kind: 'concept' | 'relationship' | 'domain' | 'timeline-entry' | 'path';
  id: string;
  title: string;
  category: string;
  summary: string;
  href: string;
  accentColor: string;
}

export function getAllDiscoveryPool(excludeDomainId?: string): DiscoveryPick[] {
  const picks: DiscoveryPick[] = [];

  for (const c of publishedConcepts) {
    if (excludeDomainId && c.domainId === excludeDomainId) continue;
    const dom = domainById.get(c.domainId);
    picks.push({
      kind: 'concept',
      id: `concept-${c.id}`,
      title: c.title,
      category: dom ? `Concept · ${dom.name}` : 'Concept',
      summary: c.summary,
      href: `/concepts/${c.slug}`,
      accentColor: dom?.color ?? '#9185F7',
    });
  }

  for (const r of publishedRelationships) {
    const src = conceptById.get(r.sourceConceptId);
    const tgt = conceptById.get(r.targetConceptId);
    if (!src || !tgt) continue;
    if (excludeDomainId && src.domainId === excludeDomainId && tgt.domainId === excludeDomainId) {
      continue;
    }
    const dom = domainById.get(src.domainId);
    picks.push({
      kind: 'relationship',
      id: `rel-${r.id}`,
      title: `${src.title} → ${tgt.title}`,
      category: `Connection · ${r.type.replace(/-/g, ' ')}`,
      summary: r.explanation,
      href: `/concepts/${src.slug}`,
      accentColor: dom?.color ?? '#B2A9FF',
    });
  }

  for (const t of publishedTimelines) {
    for (const e of t.entries) {
      if (excludeDomainId && e.linkedConceptIds.every((id) => conceptById.get(id)?.domainId === excludeDomainId)) {
        continue;
      }
      picks.push({
        kind: 'timeline-entry',
        id: `tl-${e.id}`,
        title: `${e.dateLabel}: ${e.title}`,
        category: `Timeline · ${t.title}`,
        summary: e.explanation,
        href: `/timeline/${t.slug}#${e.id}`,
        accentColor: '#DB8B86',
      });
    }
  }

  for (const p of publishedPaths) {
    picks.push({
      kind: 'path',
      id: `path-${p.id}`,
      title: p.title,
      category: `Learning Path · ${p.estimatedMinutes} min`,
      summary: p.summary,
      href: `/paths/${p.slug}`,
      accentColor: '#62C6A5',
    });
  }

  return picks;
}

export function pickRandomDiscovery(
  excludeId?: string,
  excludeDomainId?: string,
): DiscoveryPick | null {
  const pool = getAllDiscoveryPool(excludeDomainId);
  if (pool.length === 0) return null;
  const filtered = excludeId && pool.length > 1 ? pool.filter((p) => p.id !== excludeId) : pool;
  const idx = Math.floor(Math.random() * filtered.length);
  return filtered[idx] ?? pool[0] ?? null;
}
