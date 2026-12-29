import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  createCollectionId,
  createDefaultState,
  exportUserStateAsJson,
  loadUserState,
  mergeImportedUserState,
  saveUserState,
  type GraphViewState,
  type KnowverseUserState,
  type UserCollection,
} from '../lib/storage/localStore';

interface UserStateContextValue {
  state: KnowverseUserState;
  storageAvailable: boolean;
  isBookmarked: (conceptId: string) => boolean;
  toggleBookmark: (conceptId: string) => boolean;
  createCollection: (name: string, initialConceptIds?: string[]) => UserCollection | null;
  renameCollection: (collectionId: string, newName: string) => void;
  deleteCollection: (collectionId: string) => void;
  toggleConceptInCollection: (collectionId: string, conceptId: string) => boolean;
  saveNote: (conceptId: string, markdown: string) => void;
  getNote: (conceptId: string) => string;
  recordRecentConcept: (entry: { slug: string; title: string; domainId: string }) => void;
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  togglePathConceptComplete: (pathId: string, conceptId: string) => boolean;
  isPathConceptComplete: (pathId: string, conceptId: string) => boolean;
  recordChallengeAttempt: (challengeId: string, correct: boolean) => void;
  updateGraphState: (partial: Partial<GraphViewState>) => void;
  exportJson: () => string;
  importJson: (rawJson: string) => { bookmarksAdded: number; collectionsAdded: number; notesAdded: number };
  clearAllSavedData: () => void;
}

const UserStateContext = createContext<UserStateContextValue | null>(null);

export const UserStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<KnowverseUserState>(() => createDefaultState());
  const [storageAvailable, setStorageAvailable] = useState(true);
  const hydratedRef = useRef(false);

  // Hydrate asynchronously after mount to avoid SSR hydration mismatch & cascading render lint warning
  useEffect(() => {
    const id = window.setTimeout(() => {
      const loaded = loadUserState();
      hydratedRef.current = true;
      setState(loaded);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    const ok = saveUserState(state);
    if (!ok) {
      window.setTimeout(() => setStorageAvailable(false), 0);
    }
  }, [state]);

  const isBookmarked = useCallback(
    (conceptId: string) => state.bookmarks.includes(conceptId),
    [state.bookmarks],
  );

  const toggleBookmark = useCallback((conceptId: string) => {
    let added = false;
    setState((prev) => {
      const exists = prev.bookmarks.includes(conceptId);
      added = !exists;
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((id) => id !== conceptId)
          : [conceptId, ...prev.bookmarks],
      };
    });
    return added;
  }, []);

  const createCollection = useCallback(
    (name: string, initialConceptIds: string[] = []): UserCollection | null => {
      const trimmed = name.trim();
      if (!trimmed) return null;
      const now = new Date().toISOString();
      const newCol: UserCollection = {
        id: createCollectionId(),
        name: trimmed,
        conceptIds: [...new Set(initialConceptIds)],
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => ({
        ...prev,
        collections: [newCol, ...prev.collections],
      }));
      return newCol;
    },
    [],
  );

  const renameCollection = useCallback((collectionId: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      collections: prev.collections.map((c) =>
        c.id === collectionId ? { ...c, name: trimmed, updatedAt: new Date().toISOString() } : c,
      ),
    }));
  }, []);

  const deleteCollection = useCallback((collectionId: string) => {
    setState((prev) => ({
      ...prev,
      collections: prev.collections.filter((c) => c.id !== collectionId),
    }));
  }, []);

  const toggleConceptInCollection = useCallback((collectionId: string, conceptId: string) => {
    let added = false;
    setState((prev) => ({
      ...prev,
      collections: prev.collections.map((c) => {
        if (c.id !== collectionId) return c;
        const exists = c.conceptIds.includes(conceptId);
        added = !exists;
        return {
          ...c,
          conceptIds: exists
            ? c.conceptIds.filter((id) => id !== conceptId)
            : [conceptId, ...c.conceptIds],
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
    return added;
  }, []);

  const saveNote = useCallback((conceptId: string, markdown: string) => {
    setState((prev) => {
      const nextNotes = { ...prev.notes };
      if (markdown.trim().length === 0) delete nextNotes[conceptId];
      else nextNotes[conceptId] = markdown;
      return { ...prev, notes: nextNotes };
    });
  }, []);

  const getNote = useCallback((conceptId: string) => state.notes[conceptId] ?? '', [state.notes]);

  const recordRecentConcept = useCallback(
    (entry: { slug: string; title: string; domainId: string }) => {
      setState((prev) => {
        const filtered = prev.recentConcepts.filter((r) => r.slug !== entry.slug);
        return {
          ...prev,
          recentConcepts: [{ ...entry, viewedAt: new Date().toISOString() }, ...filtered].slice(0, 10),
        };
      });
    },
    [],
  );

  const addRecentSearch = useCallback((query: string) => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    setState((prev) => ({
      ...prev,
      recentSearches: [
        trimmed,
        ...prev.recentSearches.filter((q) => q.toLowerCase() !== trimmed.toLowerCase()),
      ].slice(0, 8),
    }));
  }, []);

  const clearRecentSearches = useCallback(() => {
    setState((prev) => ({ ...prev, recentSearches: [] }));
  }, []);

  const togglePathConceptComplete = useCallback((pathId: string, conceptId: string) => {
    let completed = false;
    setState((prev) => {
      const existing = prev.completedPathConcepts[pathId] ?? [];
      const has = existing.includes(conceptId);
      completed = !has;
      const next = has ? existing.filter((id) => id !== conceptId) : [...existing, conceptId];
      return {
        ...prev,
        completedPathConcepts: { ...prev.completedPathConcepts, [pathId]: next },
      };
    });
    return completed;
  }, []);

  const isPathConceptComplete = useCallback(
    (pathId: string, conceptId: string) =>
      (state.completedPathConcepts[pathId] ?? []).includes(conceptId),
    [state.completedPathConcepts],
  );

  const recordChallengeAttempt = useCallback((challengeId: string, correct: boolean) => {
    setState((prev) => {
      const existing = prev.challengeProgress[challengeId];
      return {
        ...prev,
        challengeProgress: {
          ...prev.challengeProgress,
          [challengeId]: {
            attempts: (existing?.attempts ?? 0) + 1,
            correct: (existing?.correct ?? 0) + (correct ? 1 : 0),
            lastResult: correct ? 'correct' : 'wrong',
            lastSeenAt: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const updateGraphState = useCallback((partial: Partial<GraphViewState>) => {
    setState((prev) => ({
      ...prev,
      graphState: { ...prev.graphState, ...partial },
    }));
  }, []);

  const exportJson = useCallback(() => exportUserStateAsJson(state), [state]);

  const importJson = useCallback(
    (rawJson: string) => {
      const { merged, summary } = mergeImportedUserState(state, rawJson);
      setState(merged);
      return summary;
    },
    [state],
  );

  const clearAllSavedData = useCallback(() => {
    setState(createDefaultState());
  }, []);

  const value = useMemo<UserStateContextValue>(
    () => ({
      state,
      storageAvailable,
      isBookmarked,
      toggleBookmark,
      createCollection,
      renameCollection,
      deleteCollection,
      toggleConceptInCollection,
      saveNote,
      getNote,
      recordRecentConcept,
      addRecentSearch,
      clearRecentSearches,
      togglePathConceptComplete,
      isPathConceptComplete,
      recordChallengeAttempt,
      updateGraphState,
      exportJson,
      importJson,
      clearAllSavedData,
    }),
    [
      state,
      storageAvailable,
      isBookmarked,
      toggleBookmark,
      createCollection,
      renameCollection,
      deleteCollection,
      toggleConceptInCollection,
      saveNote,
      getNote,
      recordRecentConcept,
      addRecentSearch,
      clearRecentSearches,
      togglePathConceptComplete,
      isPathConceptComplete,
      recordChallengeAttempt,
      updateGraphState,
      exportJson,
      importJson,
      clearAllSavedData,
    ],
  );

  return <UserStateContext.Provider value={value}>{children}</UserStateContext.Provider>;
};

export function useUserState(): UserStateContextValue {
  const ctx = useContext(UserStateContext);
  if (!ctx) throw new Error('useUserState must be used inside UserStateProvider');
  return ctx;
}
