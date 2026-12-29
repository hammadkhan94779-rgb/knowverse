// Versioned Local Persistence (PRD Section 5.10 & Section 14)
// Handles bookmarks, collections, personal notes, recent views, recent searches,
// learning path progress, challenge review mastery, and graph viewport state.

const STORAGE_KEY = 'knowverse_state_v1';
const STORAGE_VERSION = 1;

export interface UserCollection {
  id: string;
  name: string;
  conceptIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface RecentItem {
  slug: string;
  title: string;
  domainId: string;
  viewedAt: string;
}

export interface GraphViewState {
  selectedConceptId: string | null;
  domainFilter: string;
  zoom?: number;
  pan?: { x: number; y: number };
}

export interface ChallengeStats {
  attempts: number;
  correct: number;
  lastResult: 'correct' | 'wrong';
  lastSeenAt: string;
}

export interface KnowverseUserState {
  version: number;
  bookmarks: string[];
  collections: UserCollection[];
  notes: Record<string, string>; // conceptId -> markdown note
  recentConcepts: RecentItem[];
  recentSearches: string[];
  completedPathConcepts: Record<string, string[]>;
  challengeProgress: Record<string, ChallengeStats>;
  graphState: GraphViewState;
}

export function createDefaultState(): KnowverseUserState {
  return {
    version: STORAGE_VERSION,
    bookmarks: [],
    collections: [],
    notes: {},
    recentConcepts: [],
    recentSearches: [],
    completedPathConcepts: {},
    challengeProgress: {},
    graphState: {
      selectedConceptId: null,
      domainFilter: 'all',
    },
  };
}

function isStringArray(val: unknown): val is string[] {
  return Array.isArray(val) && val.every((x) => typeof x === 'string');
}

function sanitizeState(raw: unknown): KnowverseUserState {
  const fallback = createDefaultState();
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Record<string, unknown>;

  const bookmarks = isStringArray(obj.bookmarks) ? [...new Set(obj.bookmarks)] : [];

  const collections: UserCollection[] = Array.isArray(obj.collections)
    ? obj.collections
        .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
        .filter((c) => typeof c.id === 'string' && typeof c.name === 'string' && c.name.trim().length > 0)
        .map((c) => ({
          id: c.id as string,
          name: (c.name as string).trim(),
          conceptIds: isStringArray(c.conceptIds) ? [...new Set(c.conceptIds)] : [],
          createdAt: typeof c.createdAt === 'string' ? c.createdAt : new Date().toISOString(),
          updatedAt: typeof c.updatedAt === 'string' ? c.updatedAt : new Date().toISOString(),
        }))
    : [];

  const notes: Record<string, string> = {};
  if (obj.notes && typeof obj.notes === 'object') {
    for (const [k, v] of Object.entries(obj.notes as Record<string, unknown>)) {
      if (typeof v === 'string' && v.trim().length > 0) notes[k] = v;
    }
  }

  const recentConcepts: RecentItem[] = Array.isArray(obj.recentConcepts)
    ? obj.recentConcepts
        .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
        .filter((r) => typeof r.slug === 'string' && typeof r.title === 'string')
        .slice(0, 12)
        .map((r) => ({
          slug: r.slug as string,
          title: r.title as string,
          domainId: typeof r.domainId === 'string' ? r.domainId : 'technology',
          viewedAt: typeof r.viewedAt === 'string' ? r.viewedAt : new Date().toISOString(),
        }))
    : [];

  const recentSearches = isStringArray(obj.recentSearches)
    ? obj.recentSearches.filter((s) => s.trim().length > 0).slice(0, 8)
    : [];

  const completedPathConcepts: Record<string, string[]> = {};
  if (obj.completedPathConcepts && typeof obj.completedPathConcepts === 'object') {
    for (const [k, v] of Object.entries(obj.completedPathConcepts as Record<string, unknown>)) {
      if (isStringArray(v)) completedPathConcepts[k] = [...new Set(v)];
    }
  }

  const challengeProgress: Record<string, ChallengeStats> = {};
  if (obj.challengeProgress && typeof obj.challengeProgress === 'object') {
    for (const [k, v] of Object.entries(obj.challengeProgress as Record<string, unknown>)) {
      if (!v || typeof v !== 'object') continue;
      const entry = v as Record<string, unknown>;
      if (
        typeof entry.attempts === 'number' &&
        typeof entry.correct === 'number' &&
        (entry.lastResult === 'correct' || entry.lastResult === 'wrong')
      ) {
        challengeProgress[k] = {
          attempts: entry.attempts,
          correct: entry.correct,
          lastResult: entry.lastResult,
          lastSeenAt: typeof entry.lastSeenAt === 'string' ? entry.lastSeenAt : new Date().toISOString(),
        };
      }
    }
  }

  let graphState: GraphViewState = { selectedConceptId: null, domainFilter: 'all' };
  if (obj.graphState && typeof obj.graphState === 'object') {
    const gs = obj.graphState as Record<string, unknown>;
    graphState = {
      selectedConceptId: typeof gs.selectedConceptId === 'string' ? gs.selectedConceptId : null,
      domainFilter: typeof gs.domainFilter === 'string' ? gs.domainFilter : 'all',
      zoom: typeof gs.zoom === 'number' && Number.isFinite(gs.zoom) ? gs.zoom : undefined,
      pan:
        gs.pan &&
        typeof gs.pan === 'object' &&
        typeof (gs.pan as Record<string, unknown>).x === 'number' &&
        typeof (gs.pan as Record<string, unknown>).y === 'number'
          ? {
              x: (gs.pan as { x: number; y: number }).x,
              y: (gs.pan as { x: number; y: number }).y,
            }
          : undefined,
    };
  }

  return {
    version: STORAGE_VERSION,
    bookmarks,
    collections,
    notes,
    recentConcepts,
    recentSearches,
    completedPathConcepts,
    challengeProgress,
    graphState,
  };
}

export function loadUserState(): KnowverseUserState {
  if (typeof window === 'undefined') return createDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    return sanitizeState(JSON.parse(raw));
  } catch {
    return createDefaultState();
  }
}

export function saveUserState(state: KnowverseUserState): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, version: STORAGE_VERSION }));
    return true;
  } catch {
    return false;
  }
}

export function exportUserStateAsJson(state: KnowverseUserState): string {
  return JSON.stringify(
    {
      exportedFrom: 'Knowverse',
      schemaVersion: STORAGE_VERSION,
      exportedAt: new Date().toISOString(),
      bookmarks: state.bookmarks,
      collections: state.collections,
      notes: state.notes,
      completedPathConcepts: state.completedPathConcepts,
      challengeProgress: state.challengeProgress,
    },
    null,
    2,
  );
}

export function mergeImportedUserState(
  current: KnowverseUserState,
  rawJson: string,
): { merged: KnowverseUserState; summary: { bookmarksAdded: number; collectionsAdded: number; notesAdded: number } } {
  const parsed = JSON.parse(rawJson);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid JSON structure: expected an object.');
  }
  const incoming = sanitizeState(parsed);

  const mergedBookmarks = [...new Set([...current.bookmarks, ...incoming.bookmarks])];
  const bookmarksAdded = mergedBookmarks.length - current.bookmarks.length;

  const existingColIds = new Set(current.collections.map((c) => c.id));
  const mergedCollections = [...current.collections];
  let collectionsAdded = 0;
  for (const col of incoming.collections) {
    if (existingColIds.has(col.id)) {
      const idx = mergedCollections.findIndex((c) => c.id === col.id);
      if (idx >= 0) {
        mergedCollections[idx] = {
          ...mergedCollections[idx],
          conceptIds: [...new Set([...mergedCollections[idx].conceptIds, ...col.conceptIds])],
          updatedAt: new Date().toISOString(),
        };
      }
    } else {
      mergedCollections.unshift(col);
      collectionsAdded++;
    }
  }

  const mergedNotes = { ...current.notes };
  let notesAdded = 0;
  for (const [k, v] of Object.entries(incoming.notes)) {
    if (!mergedNotes[k]) notesAdded++;
    mergedNotes[k] = v;
  }

  const mergedPaths: Record<string, string[]> = { ...current.completedPathConcepts };
  for (const [pid, list] of Object.entries(incoming.completedPathConcepts)) {
    mergedPaths[pid] = [...new Set([...(mergedPaths[pid] ?? []), ...list])];
  }

  const mergedChallenges: Record<string, ChallengeStats> = {
    ...current.challengeProgress,
    ...incoming.challengeProgress,
  };

  return {
    merged: {
      ...current,
      bookmarks: mergedBookmarks,
      collections: mergedCollections,
      notes: mergedNotes,
      completedPathConcepts: mergedPaths,
      challengeProgress: mergedChallenges,
    },
    summary: { bookmarksAdded, collectionsAdded, notesAdded },
  };
}

export function createCollectionId(): string {
  return `col-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
