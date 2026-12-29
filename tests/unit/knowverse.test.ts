import { describe, expect, it, beforeEach } from 'vitest';
import domainsRaw from '../../src/data/domains.json';
import sourcesRaw from '../../src/data/sources.json';
import conceptsRaw from '../../src/data/concepts.json';
import relationshipsRaw from '../../src/data/relationships.json';
import learningPathsRaw from '../../src/data/learningPaths.json';
import timelinesRaw from '../../src/data/timelines.json';
import challengesRaw from '../../src/data/challenges.json';
import { validateKnowledgeDataset } from '../../src/lib/validation/schemas';
import {
  getDomainConceptCount,
  getPublishedConcepts,
  getPublishedDomains,
  getPublishedRelationships,
  pickRandomDiscovery,
} from '../../src/lib/content/repository';
import { buildCytoscapeElements, clearGraphCache } from '../../src/lib/graph/layout';
import { findShortestPath, getNeighborhoodIds } from '../../src/lib/graph/pathfinder';
import { searchKnowledge } from '../../src/lib/search/searchEngine';
import {
  createDefaultState,
  exportUserStateAsJson,
  loadUserState,
  mergeImportedUserState,
  saveUserState,
} from '../../src/lib/storage/localStore';

describe('Knowverse content validation', () => {
  it('validates the expanded 10-domain dataset with zero errors', () => {
    const issues = validateKnowledgeDataset({
      domains: domainsRaw,
      sources: sourcesRaw,
      concepts: conceptsRaw,
      relationships: relationshipsRaw,
      learningPaths: learningPathsRaw,
      timelines: timelinesRaw,
      challenges: challengesRaw,
    });
    expect(issues.filter((i) => i.level === 'error')).toEqual([]);
  });

  it('catches broken relationship endpoints', () => {
    const brokenRels = [
      ...relationshipsRaw,
      {
        id: 'rel-broken-test',
        sourceConceptId: 'nonexistent-concept',
        targetConceptId: 'algorithms',
        type: 'depends-on',
        explanation: 'This relationship intentionally points to a missing node for testing.',
        sources: ['src-mit-6006-2020'],
        status: 'published',
      },
    ];
    const issues = validateKnowledgeDataset({
      domains: domainsRaw,
      sources: sourcesRaw,
      concepts: conceptsRaw,
      relationships: brokenRels,
      learningPaths: learningPathsRaw,
      timelines: timelinesRaw,
      challenges: challengesRaw,
    });
    expect(issues.some((i) => i.code === 'MISSING_REL_SOURCE')).toBe(true);
  });

  it('populates all 10 PRD domains with verified concepts', () => {
    for (const d of getPublishedDomains()) {
      expect(getDomainConceptCount(d.id), `Domain ${d.id} should have published concepts`).toBeGreaterThanOrEqual(1);
    }
  });

  it('picks random discovery strictly from published content and respects exclusion', () => {
    const pick = pickRandomDiscovery(undefined, 'technology');
    expect(pick).not.toBeNull();
    expect(pick?.category.toLowerCase()).not.toContain('concept · technology');
  });
});

describe('Knowverse graph layout & Path Finder', () => {
  beforeEach(() => clearGraphCache());

  it('produces nodes and edges mapping strictly to published entities', () => {
    const concepts = getPublishedConcepts();
    const relationships = getPublishedRelationships();
    const domains = getPublishedDomains();
    const elements = buildCytoscapeElements({ concepts, relationships, domains });

    const nodes = elements.filter((e) => !('source' in (e.data ?? {})));
    const edges = elements.filter((e) => 'source' in (e.data ?? {}));
    expect(nodes.length).toBe(concepts.length);
    expect(edges.length).toBe(relationships.length);
  });

  it('finds shortest verified cross-domain path between concepts', () => {
    const rels = getPublishedRelationships();
    const path = findShortestPath('printing-press', 'large-language-models', rels);
    expect(path).not.toBeNull();
    expect(path!.conceptIds[0]).toBe('printing-press');
    expect(path!.conceptIds[path!.conceptIds.length - 1]).toBe('large-language-models');
    expect(path!.hops.length).toBeGreaterThanOrEqual(2);
  });

  it('computes 1-hop ego-network neighborhood accurately', () => {
    const rels = getPublishedRelationships();
    const hop1 = getNeighborhoodIds('dna-double-helix', 1, rels);
    expect(hop1.has('dna-double-helix')).toBe(true);
    expect(hop1.has('evolution-by-natural-selection')).toBe(true);
    expect(hop1.has('information-theory')).toBe(true);
  });

  it('filters graph elements by relationship type', () => {
    const elements = buildCytoscapeElements({
      concepts: getPublishedConcepts(),
      relationships: getPublishedRelationships(),
      domains: getPublishedDomains(),
      relTypeFilter: 'contrasts-with',
    });
    const edges = elements.filter((e) => 'source' in (e.data ?? {}));
    expect(edges.length).toBeGreaterThanOrEqual(2);
    expect(edges.every((e) => (e.data as { type: string }).type === 'contrasts-with')).toBe(true);
  });
});

describe('Knowverse search engine', () => {
  it('performs case-insensitive ranked search across concepts, people, and expanded domains', () => {
    expect(searchKnowledge({ query: 'transformer' })[0]?.title).toContain('Transformer');
    expect(searchKnowledge({ query: 'shannon', type: 'person' }).some((r) => r.title.includes('Shannon'))).toBe(true);
    expect(searchKnowledge({ query: 'greenhouse' }).some((r) => r.title.includes('Greenhouse'))).toBe(true);
    expect(searchKnowledge({ query: 'zzzznotarealconcept123' })).toEqual([]);
  });
});

describe('Knowverse local persistence, notes & JSON import/merge', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('recovers safely from malformed JSON in localStorage', () => {
    window.localStorage.setItem('knowverse_state_v1', '{broken json!!!');
    const state = loadUserState();
    expect(state.bookmarks).toEqual([]);
    expect(state.collections).toEqual([]);
    expect(state.notes).toEqual({});
  });

  it('saves, exports, and merges imported JSON backups cleanly', () => {
    const state = createDefaultState();
    state.bookmarks = ['transformer-architecture'];
    state.notes = { 'transformer-architecture': 'Self-attention notes.' };
    expect(saveUserState(state)).toBe(true);

    const backup = JSON.stringify({
      bookmarks: ['transformer-architecture', 'dna-double-helix'],
      collections: [
        {
          id: 'col-import-1',
          name: 'Bio + Info',
          conceptIds: ['dna-double-helix', 'information-theory'],
          createdAt: '2026-12-29T00:00:00.000Z',
          updatedAt: '2026-12-29T00:00:00.000Z',
        },
      ],
      notes: { 'dna-double-helix': 'A-T and C-G base pairing.' },
    });

    const { merged, summary } = mergeImportedUserState(loadUserState(), backup);
    expect(summary.bookmarksAdded).toBe(1);
    expect(summary.collectionsAdded).toBe(1);
    expect(summary.notesAdded).toBe(1);
    expect(merged.notes['transformer-architecture']).toBe('Self-attention notes.');
    expect(merged.notes['dna-double-helix']).toBe('A-T and C-G base pairing.');

    const exported = JSON.parse(exportUserStateAsJson(merged));
    expect(exported.exportedFrom).toBe('Knowverse');
    expect(exported.bookmarks).toHaveLength(2);
  });
});
