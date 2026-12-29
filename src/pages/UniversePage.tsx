import React, { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { ArrowRight, BookmarkPlus, GitCompareArrows, List, Network, Search, X } from 'lucide-react';
import {
  getConceptById,
  getDomainConceptCount,
  getPublishedConcepts,
  getPublishedDomains,
  getPublishedRelationships,
  getRelationshipsForConcept,
} from '../lib/content/repository';
import { findShortestPath } from '../lib/graph/pathfinder';
import { RELATIONSHIP_LABELS, type RelationshipType } from '../types/knowledge';
import { useUserState } from '../app/UserStateContext';
import { useToast } from '../components/ui/ToastProvider';
import { SeoHead } from '../components/layout/SeoHead';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';
import { KnowledgeGraph } from '../components/graph/KnowledgeGraph';
import { NodePreviewPanel } from '../components/graph/NodePreviewPanel';
import { GraphListAlternative } from '../components/graph/GraphListAlternative';

const emptySubscribe = () => () => {};
const useIsClient = () => useSyncExternalStore(emptySubscribe, () => true, () => false);

const REL_TYPES = Object.keys(RELATIONSHIP_LABELS) as RelationshipType[];

export const UniversePage: React.FC = () => {
  const { state, updateGraphState, createCollection } = useUserState();
  const { showToast } = useToast();
  const isClient = useIsClient();

  const domains = getPublishedDomains();
  const concepts = getPublishedConcepts();
  const relationships = getPublishedRelationships();

  const activeDomains = useMemo(
    () => domains.filter((d) => getDomainConceptCount(d.id) > 0),
    [domains],
  );

  const [domainFilter, setDomainFilter] = useState<string>(state.graphState.domainFilter || 'all');
  const [relTypeFilter, setRelTypeFilter] = useState<RelationshipType | 'all'>('all');
  const [query, setQuery] = useState('');
  const [selectedConceptId, setSelectedConceptId] = useState<string | null>(
    state.graphState.selectedConceptId,
  );
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'graph' | 'list'>('graph');

  // Ego-network progressive focus (1-hop / 2-hop / full)
  const [egoCenterId, setEgoCenterId] = useState<string | null>(null);
  const [egoDepth, setEgoDepth] = useState<1 | 2>(1);

  // Shortest-path finder ("Connect Two Ideas")
  const [pathFinderOpen, setPathFinderOpen] = useState(false);
  const [pathStart, setPathStart] = useState<string>('binary-and-boolean-logic');
  const [pathEnd, setPathEnd] = useState<string>('large-language-models');
  const [activePathResult, setActivePathResult] = useState<{
    conceptIds: string[];
    edgeIds: string[];
    labels: string[];
  } | null>(null);

  // Exploration Trail ("Rabbit Hole")
  const [trail, setTrail] = useState<string[]>([]);

  const handleSelectConcept = useCallback((id: string | null) => {
    setSelectedEdgeId(null);
    setSelectedConceptId(id);
    if (id) {
      setTrail((prev) => (prev[prev.length - 1] === id ? prev : [...prev.filter((x) => x !== id), id].slice(-8)));
    }
  }, []);

  useEffect(() => {
    updateGraphState({ selectedConceptId, domainFilter });
  }, [selectedConceptId, domainFilter, updateGraphState]);

  // Keyboard neighbor traversal (ArrowRight / ArrowLeft cycles connected neighbors when a concept is focused)
  useEffect(() => {
    if (!selectedConceptId) return;
    const onKey = (e: KeyboardEvent) => {
      const active = document.activeElement;
      if (
        active instanceof HTMLInputElement ||
        active instanceof HTMLSelectElement ||
        active instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const { all } = getRelationshipsForConcept(selectedConceptId);
        const neighborIds = Array.from(
          new Set(
            all.map((r) =>
              r.sourceConceptId === selectedConceptId ? r.targetConceptId : r.sourceConceptId,
            ),
          ),
        );
        if (neighborIds.length === 0) return;
        e.preventDefault();
        const nextId =
          e.key === 'ArrowRight' ? neighborIds[0] : neighborIds[neighborIds.length - 1];
        if (nextId) handleSelectConcept(nextId);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedConceptId, handleSelectConcept]);

  const selectedConcept = useMemo(
    () => (selectedConceptId ? getConceptById(selectedConceptId) ?? null : null),
    [selectedConceptId],
  );

  const selectedEdge = useMemo(
    () => (selectedEdgeId ? relationships.find((r) => r.id === selectedEdgeId) ?? null : null),
    [selectedEdgeId, relationships],
  );

  const listConcepts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return concepts.filter((c) => {
      const domOk = domainFilter === 'all' || c.domainId === domainFilter;
      const qOk =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q));
      return domOk && qOk;
    });
  }, [concepts, domainFilter, query]);

  const handleFindPath = () => {
    const res = findShortestPath(pathStart, pathEnd, relationships);
    if (!res) {
      setActivePathResult(null);
      showToast('No verified connection path found between those concepts.', 'info');
      return;
    }
    setSelectedConceptId(null);
    setSelectedEdgeId(null);
    setEgoCenterId(null);
    setDomainFilter('all');
    setRelTypeFilter('all');
    setActivePathResult({
      conceptIds: res.conceptIds,
      edgeIds: res.hops.map((h) => h.relationship.id),
      labels: res.hops.map((h) => RELATIONSHIP_LABELS[h.relationship.type].label),
    });
    showToast(`Found ${res.hops.length}-hop verified path`, 'success');
  };

  const handleSaveTrail = () => {
    if (trail.length === 0) return;
    const first = getConceptById(trail[0])?.title ?? 'Exploration';
    const col = createCollection(`Trail: ${first}`, trail);
    if (col) showToast(`Saved ${trail.length} concepts to “${col.name}”`, 'success');
  };

  const handleToggleEgo = (id: string) => {
    if (egoCenterId === id) {
      setEgoCenterId(null);
    } else {
      setEgoCenterId(id);
      setEgoDepth(1);
    }
  };

  const hasPreview = Boolean(selectedConcept || selectedEdge);

  return (
    <div className="universe-shell">
      <SeoHead
        title="Knowledge Universe — Interactive Graph"
        description="Explore verified relationships across all 10 knowledge domains with Knowverse's interactive graph, Path Finder, edge inspector, and accessible list view."
        canonicalPath="/universe"
      />

      <h1 className="sr-only">Knowverse Interactive Knowledge Universe</h1>

      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {selectedEdge
          ? `Inspecting relationship: ${selectedEdge.explanation}`
          : selectedConcept
            ? `Selected concept: ${selectedConcept.title}. ${selectedConcept.summary}`
            : 'No concept selected.'}
      </div>

      {/* Top Graph Toolbar */}
      <div className="universe-toolbar">
        <div className="universe-toolbar-group" style={{ flex: 1, minWidth: 0 }}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search
              size={15}
              color="var(--muted)"
              aria-hidden="true"
              style={{ position: 'absolute', left: 10, pointerEvents: 'none' }}
            />
            <input
              id="universe-search-input"
              type="search"
              className="input universe-search-input"
              style={{ paddingLeft: 32 }}
              placeholder="Filter concepts..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Filter concepts inside knowledge graph"
            />
          </div>

          <button
            type="button"
            id="universe-pathfinder-toggle"
            className={`btn btn-sm ${pathFinderOpen || activePathResult ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setPathFinderOpen((p) => !p)}
            aria-expanded={pathFinderOpen}
          >
            <GitCompareArrows size={15} aria-hidden="true" />
            <span>Connect</span>
          </button>
        </div>

        <div className="universe-toolbar-group" role="group" aria-label="View mode">
          <button
            type="button"
            id="universe-view-graph"
            className={`btn btn-sm ${viewMode === 'graph' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setViewMode('graph')}
            aria-pressed={viewMode === 'graph'}
          >
            <Network size={15} aria-hidden="true" />
            <span>Graph</span>
          </button>
          <button
            type="button"
            id="universe-view-list"
            className={`btn btn-sm ${viewMode === 'list' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setViewMode('list')}
            aria-pressed={viewMode === 'list'}
          >
            <List size={15} aria-hidden="true" />
            <span>List</span>
          </button>
        </div>
      </div>

      {/* Collapsible Path Finder Bar */}
      {pathFinderOpen && (
        <div
          style={{
            padding: '0.625rem 0.875rem',
            background: 'var(--elevated)',
            borderBottom: '1px solid var(--border-strong)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.5rem',
            alignItems: 'center',
            zIndex: 14,
          }}
        >
          <select
            id="path-start-select"
            className="input"
            style={{ width: 'auto', minHeight: 38, maxWidth: 210, fontSize: '0.84rem' }}
            value={pathStart}
            onChange={(e) => setPathStart(e.target.value)}
            aria-label="Start concept for path finder"
          >
            {concepts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <ArrowRight size={15} color="var(--muted)" aria-hidden="true" />
          <select
            id="path-end-select"
            className="input"
            style={{ width: 'auto', minHeight: 38, maxWidth: 210, fontSize: '0.84rem' }}
            value={pathEnd}
            onChange={(e) => setPathEnd(e.target.value)}
            aria-label="End concept for path finder"
          >
            {concepts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <button type="button" id="find-path-btn" className="btn btn-primary btn-sm" onClick={handleFindPath}>
            Find path
          </button>
          {activePathResult && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setActivePathResult(null)}
            >
              <X size={14} aria-hidden="true" />
              Clear path
            </button>
          )}
        </div>
      )}

      {/* Active Path Chain Strip */}
      {activePathResult && (
        <div
          className="graph-mobile-filters"
          style={{
            display: 'flex',
            background: 'rgba(98, 198, 165, 0.08)',
            borderBottom: '1px solid rgba(98, 198, 165, 0.35)',
            alignItems: 'center',
          }}
        >
          <span className="mono-meta" style={{ color: 'var(--success)', flexShrink: 0, marginRight: 4 }}>
            Path:
          </span>
          {activePathResult.conceptIds.map((id, idx) => {
            const c = getConceptById(id);
            if (!c) return null;
            return (
              <React.Fragment key={id}>
                <button
                  type="button"
                  className="pill-filter"
                  style={{ borderColor: 'rgba(98,198,165,0.45)', color: 'var(--text)' }}
                  onClick={() => handleSelectConcept(id)}
                >
                  {c.title}
                </button>
                {activePathResult.labels[idx] && (
                  <span className="mono-meta" style={{ fontSize: '0.68rem', flexShrink: 0 }}>
                    → {activePathResult.labels[idx]} →
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* Session Exploration Trail */}
      {trail.length > 0 && !activePathResult && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.375rem',
            overflowX: 'auto',
            padding: '0.35rem 0.875rem',
            background: 'var(--surface-subtle)',
            borderBottom: '1px solid var(--border)',
          }}
          aria-label="Exploration trail"
        >
          <span className="mono-meta" style={{ fontSize: '0.66rem', flexShrink: 0 }}>Trail:</span>
          {trail.map((id) => {
            const c = getConceptById(id);
            if (!c) return null;
            return (
              <button
                key={id}
                type="button"
                className={`pill-filter${id === selectedConceptId ? ' is-active' : ''}`}
                style={{ minHeight: 28, fontSize: '0.74rem', padding: '0.15rem 0.6rem' }}
                onClick={() => handleSelectConcept(id)}
              >
                {c.title}
              </button>
            );
          })}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ minHeight: 28, padding: '0.15rem 0.5rem', fontSize: '0.72rem', flexShrink: 0 }}
            onClick={handleSaveTrail}
            title="Save this exploration trail as a collection"
          >
            <BookmarkPlus size={13} aria-hidden="true" />
            Save
          </button>
        </div>
      )}

      {/* Mobile horizontal domain filter pills */}
      <div className="graph-mobile-filters" role="group" aria-label="Filter by domain">
        <button
          type="button"
          className={`pill-filter${domainFilter === 'all' ? ' is-active' : ''}`}
          onClick={() => setDomainFilter('all')}
        >
          All ({concepts.length})
        </button>
        {activeDomains.map((d) => (
          <button
            key={d.id}
            type="button"
            className={`pill-filter${domainFilter === d.id ? ' is-active' : ''}`}
            onClick={() => setDomainFilter(d.id)}
          >
            <span className="domain-dot" style={{ backgroundColor: d.color }} aria-hidden="true" />
            {d.name} ({getDomainConceptCount(d.id)})
          </button>
        ))}
      </div>

      <div className={`universe-workspace${hasPreview ? ' has-preview' : ''}`}>
        {/* Desktop left exploration sidebar */}
        <aside className="universe-sidebar" aria-label="Graph filters">
          <div>
            <div className="mono-meta" style={{ marginBottom: '0.5rem' }}>
              Filter by domain
            </div>
            <div className="filter-list">
              <button
                type="button"
                className={`filter-chip-btn${domainFilter === 'all' ? ' is-active' : ''}`}
                onClick={() => setDomainFilter('all')}
              >
                <span className="filter-chip-left"><span>All domains</span></span>
                <span className="mono-meta">{concepts.length}</span>
              </button>
              {activeDomains.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className={`filter-chip-btn${domainFilter === d.id ? ' is-active' : ''}`}
                  onClick={() => setDomainFilter(d.id)}
                >
                  <span className="filter-chip-left">
                    <span className="domain-dot" style={{ backgroundColor: d.color }} aria-hidden="true" />
                    <span>{d.name}</span>
                  </span>
                  <span className="mono-meta">{getDomainConceptCount(d.id)}</span>
                </button>
              ))}
            </div>
          </div>

          <div style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
            <label htmlFor="rel-type-select" className="mono-meta" style={{ display: 'block', marginBottom: '0.45rem' }}>
              Relationship type
            </label>
            <select
              id="rel-type-select"
              className="input"
              style={{ minHeight: 38, fontSize: '0.82rem' }}
              value={relTypeFilter}
              onChange={(e) => setRelTypeFilter(e.target.value as RelationshipType | 'all')}
            >
              <option value="all">All types ({relationships.length})</option>
              {REL_TYPES.map((rt) => (
                <option key={rt} value={rt}>
                  {RELATIONSHIP_LABELS[rt].label}
                </option>
              ))}
            </select>
          </div>

          {egoCenterId && (
            <div style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }} className="stack-2">
              <span className="mono-meta" style={{ color: 'var(--secondary)' }}>Focus neighborhood</span>
              <div className="row-wrap">
                <button
                  type="button"
                  className={`pill-filter${egoDepth === 1 ? ' is-active' : ''}`}
                  onClick={() => setEgoDepth(1)}
                >
                  1 hop
                </button>
                <button
                  type="button"
                  className={`pill-filter${egoDepth === 2 ? ' is-active' : ''}`}
                  onClick={() => setEgoDepth(2)}
                >
                  2 hops
                </button>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEgoCenterId(null)}>
                Show full graph
              </button>
            </div>
          )}

          <div style={{ marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
            <p className="muted-text" style={{ fontSize: '0.76rem', lineHeight: 1.5 }}>
              Click any node to preview or any edge to inspect its explanation &amp; sources. Use
              ←/→ keys to step to neighbors.
            </p>
          </div>
        </aside>

        {/* Main graph or accessible list alternative */}
        {viewMode === 'list' ? (
          <GraphListAlternative
            concepts={listConcepts}
            domains={domains}
            onSelectConcept={(id) => handleSelectConcept(id)}
          />
        ) : (
          <ErrorBoundary fallbackTitle="Knowledge graph encountered an error">
            {isClient ? (
              <KnowledgeGraph
                concepts={concepts}
                relationships={relationships}
                domains={domains}
                domainFilter={domainFilter}
                relTypeFilter={relTypeFilter}
                query={query}
                selectedConceptId={selectedConceptId}
                selectedEdgeId={selectedEdgeId}
                highlightedPathIds={activePathResult?.conceptIds ?? null}
                highlightedEdgeIds={activePathResult?.edgeIds ?? null}
                egoCenterId={egoCenterId}
                egoDepth={egoCenterId ? egoDepth : null}
                onSelectConcept={handleSelectConcept}
                onSelectEdge={(eid) => {
                  setSelectedConceptId(null);
                  setSelectedEdgeId(eid);
                }}
                initialZoom={state.graphState.zoom}
                initialPan={state.graphState.pan}
                onViewportChange={(vp) => updateGraphState(vp)}
              />
            ) : (
              <div className="graph-stage" style={{ padding: '1.5rem' }}>
                <p className="muted-text">
                  Interactive knowledge graph of {concepts.length} published concepts and{' '}
                  {relationships.length} verified relationships across all {activeDomains.length}{' '}
                  domains.
                </p>
              </div>
            )}
          </ErrorBoundary>
        )}

        <NodePreviewPanel
          concept={selectedConcept}
          edge={selectedEdge}
          egoActive={Boolean(selectedConcept && egoCenterId === selectedConcept.id)}
          onToggleEgo={handleToggleEgo}
          onClose={() => {
            setSelectedConceptId(null);
            setSelectedEdgeId(null);
          }}
          onSelectRelated={(id) => handleSelectConcept(id)}
        />
      </div>
    </div>
  );
};
