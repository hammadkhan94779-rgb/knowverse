import type { ElementDefinition } from 'cytoscape';
import type {
  KnowledgeConcept,
  KnowledgeDomain,
  KnowledgeRelationship,
  RelationshipType,
} from '../../types/knowledge';
import { getNeighborhoodIds } from './pathfinder';

export interface GraphBuildOptions {
  concepts: KnowledgeConcept[];
  relationships: KnowledgeRelationship[];
  domains: KnowledgeDomain[];
  domainFilter?: string;
  relTypeFilter?: RelationshipType | 'all';
  query?: string;
  egoCenterId?: string | null;
  egoDepth?: number | null;
}

// Deterministic, collision-free curated coordinates across all 10 domains.
const CURATED_POSITIONS: Record<string, { x: number; y: number }> = {
  // Computing Foundations (left-center)
  'binary-and-boolean-logic': { x: -390, y: 120 },
  'turing-machine': { x: -360, y: -90 },
  algorithms: { x: -160, y: -190 },
  'data-structures': { x: -240, y: 10 },
  'operating-systems': { x: -390, y: 310 },
  'relational-databases': { x: -140, y: 240 },

  // Networks & Security (lower-center / right)
  'internet-protocol': { x: 110, y: 360 },
  'transmission-control-protocol': { x: 30, y: 170 },
  'domain-name-system': { x: 310, y: 270 },
  'http-and-the-web': { x: 260, y: 70 },
  'public-key-cryptography': { x: 470, y: 190 },
  'transport-layer-security': { x: 440, y: -20 },

  // Artificial Intelligence (upper-center / right)
  'artificial-intelligence': { x: 40, y: -250 },
  'machine-learning': { x: 240, y: -230 },
  'neural-networks': { x: 420, y: -240 },
  backpropagation: { x: 560, y: -120 },
  'transformer-architecture': { x: 650, y: -280 },
  'large-language-models': { x: 820, y: -160 },

  // Cross-disciplinary Bridge & Expanded Domains (outer ring)
  'formal-logic': { x: -580, y: -120 },
  'information-theory': { x: -10, y: 510 },
  'bayes-theorem': { x: 230, y: -440 },
  calculus: { x: 740, y: -20 },
  'ai-ethics-and-epistemology': { x: 630, y: -480 },
  'working-memory-limits': { x: 450, y: -430 },
  'cognitive-biases': { x: 440, y: -620 },
  'relativity-and-gps': { x: -240, y: 490 },
  'quantum-wave-particle-duality': { x: -250, y: 560 },
  'harmonic-series-music': { x: -450, y: 460 },
  'dna-double-helix': { x: -40, y: 690 },
  'evolution-by-natural-selection': { x: 180, y: 710 },
  'plate-tectonics': { x: 400, y: 690 },
  'greenhouse-effect': { x: 600, y: 610 },
  'supply-and-demand': { x: 770, y: -410 },
  'game-theory': { x: 180, y: -630 },
  'birth-of-the-web': { x: 660, y: 120 },
  'printing-press': { x: 850, y: 200 },
};

const graphCache = new Map<string, ElementDefinition[]>();

function computeFallbackPosition(index: number, total: number, radius = 520): { x: number; y: number } {
  const angle = (index / Math.max(total, 1)) * Math.PI * 2;
  return {
    x: Math.round(Math.cos(angle) * radius),
    y: Math.round(Math.sin(angle) * radius),
  };
}

export function getConceptPosition(conceptId: string, index: number, total: number): { x: number; y: number } {
  return CURATED_POSITIONS[conceptId] ?? computeFallbackPosition(index, total);
}

export function buildCytoscapeElements(options: GraphBuildOptions): ElementDefinition[] {
  const {
    concepts,
    relationships,
    domains,
    domainFilter,
    relTypeFilter = 'all',
    query,
    egoCenterId,
    egoDepth,
  } = options;

  const cacheKey = `${domainFilter ?? 'all'}::${relTypeFilter}::${(query ?? '').trim().toLowerCase()}::${egoCenterId ?? ''}::${egoDepth ?? ''}::${concepts.length}::${relationships.length}`;
  const cached = graphCache.get(cacheKey);
  if (cached) return cached;

  const domainMap = new Map(domains.map((d) => [d.id, d]));
  const normalizedQuery = (query ?? '').trim().toLowerCase();

  const activeRelationships =
    relTypeFilter && relTypeFilter !== 'all'
      ? relationships.filter((r) => r.type === relTypeFilter)
      : relationships;

  const degreeMap = new Map<string, number>();
  for (const r of activeRelationships) {
    degreeMap.set(r.sourceConceptId, (degreeMap.get(r.sourceConceptId) ?? 0) + 1);
    degreeMap.set(r.targetConceptId, (degreeMap.get(r.targetConceptId) ?? 0) + 1);
  }

  let includedIds = new Set<string>();
  for (const c of concepts) {
    const matchesDomain = !domainFilter || domainFilter === 'all' || c.domainId === domainFilter;
    const matchesQuery =
      !normalizedQuery ||
      c.title.toLowerCase().includes(normalizedQuery) ||
      c.summary.toLowerCase().includes(normalizedQuery) ||
      c.tags.some((t) => t.toLowerCase().includes(normalizedQuery));
    const matchesRelType = relTypeFilter === 'all' || (degreeMap.get(c.id) ?? 0) > 0;
    if (matchesDomain && matchesQuery && matchesRelType) {
      includedIds.add(c.id);
    }
  }

  if (domainFilter && domainFilter !== 'all' && !normalizedQuery) {
    const neighborIds = new Set<string>();
    for (const r of activeRelationships) {
      if (includedIds.has(r.sourceConceptId)) neighborIds.add(r.targetConceptId);
      if (includedIds.has(r.targetConceptId)) neighborIds.add(r.sourceConceptId);
    }
    includedIds = new Set([...includedIds, ...neighborIds]);
  }

  if (egoCenterId && egoDepth && egoDepth > 0) {
    const egoIds = getNeighborhoodIds(egoCenterId, egoDepth, activeRelationships);
    includedIds = new Set([...includedIds].filter((id) => egoIds.has(id)));
    includedIds.add(egoCenterId);
  }

  const visibleConcepts = concepts.filter((c) => includedIds.has(c.id));
  const elements: ElementDefinition[] = [];

  visibleConcepts.forEach((concept, idx) => {
    const dom = domainMap.get(concept.domainId);
    const degree = degreeMap.get(concept.id) ?? 0;
    const size = Math.min(54, Math.max(32, 30 + degree * 3.5));
    const position = getConceptPosition(concept.id, idx, visibleConcepts.length);
    const isBridge = Boolean(domainFilter && domainFilter !== 'all' && concept.domainId !== domainFilter);

    elements.push({
      data: {
        id: concept.id,
        slug: concept.slug,
        label: concept.title,
        domainId: concept.domainId,
        domainName: dom?.name ?? concept.domainId,
        subdomainId: concept.subdomainId ?? '',
        color: dom?.color ?? '#9185F7',
        degree,
        size,
        isBridge,
      },
      position: { ...position },
      classes: isBridge ? 'bridge-node' : undefined,
    });
  });

  const visibleSet = new Set(visibleConcepts.map((c) => c.id));
  for (const rel of activeRelationships) {
    if (!visibleSet.has(rel.sourceConceptId) || !visibleSet.has(rel.targetConceptId)) {
      continue;
    }
    elements.push({
      data: {
        id: rel.id,
        source: rel.sourceConceptId,
        target: rel.targetConceptId,
        type: rel.type,
        label: rel.type.replace(/-/g, ' '),
        explanation: rel.explanation,
      },
    });
  }

  if (graphCache.size > 40) {
    graphCache.clear();
  }
  graphCache.set(cacheKey, elements);
  return elements;
}

export function clearGraphCache(): void {
  graphCache.clear();
}
