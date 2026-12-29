import React, { useEffect, useMemo, useRef, useState } from 'react';
import cytoscape, { type Core } from 'cytoscape';
import { LocateFixed, Maximize2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { buildCytoscapeElements } from '../../lib/graph/layout';
import type {
  KnowledgeConcept,
  KnowledgeDomain,
  KnowledgeRelationship,
  RelationshipType,
} from '../../types/knowledge';

export interface KnowledgeGraphProps {
  concepts: KnowledgeConcept[];
  relationships: KnowledgeRelationship[];
  domains: KnowledgeDomain[];
  domainFilter?: string;
  relTypeFilter?: RelationshipType | 'all';
  query?: string;
  selectedConceptId: string | null;
  selectedEdgeId?: string | null;
  highlightedPathIds?: string[] | null;
  highlightedEdgeIds?: string[] | null;
  egoCenterId?: string | null;
  egoDepth?: number | null;
  onSelectConcept: (conceptId: string | null) => void;
  onSelectEdge?: (edgeId: string | null) => void;
  initialZoom?: number;
  initialPan?: { x: number; y: number };
  onViewportChange?: (viewport: { zoom: number; pan: { x: number; y: number } }) => void;
  compact?: boolean;
  hideLegend?: boolean;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const KnowledgeGraph: React.FC<KnowledgeGraphProps> = ({
  concepts,
  relationships,
  domains,
  domainFilter = 'all',
  relTypeFilter = 'all',
  query = '',
  selectedConceptId,
  selectedEdgeId = null,
  highlightedPathIds = null,
  highlightedEdgeIds = null,
  egoCenterId = null,
  egoDepth = null,
  onSelectConcept,
  onSelectEdge,
  initialZoom,
  initialPan,
  onViewportChange,
  compact = false,
  hideLegend = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<Core | null>(null);
  const [graphReady, setGraphReady] = useState(false);
  const [graphError, setGraphError] = useState<string | null>(null);
  const [showEdgeLabels, setShowEdgeLabels] = useState(false);

  const elements = useMemo(
    () =>
      buildCytoscapeElements({
        concepts,
        relationships,
        domains,
        domainFilter,
        relTypeFilter,
        query,
        egoCenterId,
        egoDepth,
      }),
    [concepts, relationships, domains, domainFilter, relTypeFilter, query, egoCenterId, egoDepth],
  );

  const nodeCount = useMemo(
    () => elements.filter((el) => !('source' in (el.data ?? {}))).length,
    [elements],
  );

  const visibleDomains = useMemo(() => {
    const ids = new Set<string>();
    for (const el of elements) {
      const data = el.data as Record<string, unknown> | undefined;
      if (data && !data.source && typeof data.domainId === 'string') {
        ids.add(data.domainId);
      }
    }
    return domains.filter((d) => ids.has(d.id));
  }, [elements, domains]);

  // Sync callback refs inside an effect (React Compiler safe)
  const onSelectRef = useRef(onSelectConcept);
  const onSelectEdgeRef = useRef(onSelectEdge);
  const onViewportRef = useRef(onViewportChange);
  useEffect(() => {
    onSelectRef.current = onSelectConcept;
    onSelectEdgeRef.current = onSelectEdge;
    onViewportRef.current = onViewportChange;
  }, [onSelectConcept, onSelectEdge, onViewportChange]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cy: Core | null = null;
    let initFailed = false;

    try {
      const isNarrow = container.clientWidth < 640;
      const fitPadding = compact ? 32 : isNarrow ? 26 : 56;
      cy = cytoscape({
        container,
        elements,
        minZoom: 0.18,
        maxZoom: 2.5,
        wheelSensitivity: 0.22,
        boxSelectionEnabled: false,
        autoungrabify: false,
        layout: {
          name: 'preset',
          fit: !(initialZoom && initialPan),
          padding: fitPadding,
        },
        style: [
          {
            selector: 'node',
            style: {
              'background-color': 'data(color)',
              width: 'data(size)',
              height: 'data(size)',
              label: 'data(label)',
              color: '#F3F3F8',
              'font-family': 'Inter, system-ui, sans-serif',
              'font-size': compact ? '11px' : '12px',
              'font-weight': 500,
              'text-valign': 'bottom',
              'text-halign': 'center',
              'text-margin-y': 7,
              'text-wrap': 'wrap',
              'text-max-width': '118px',
              'text-background-color': '#080B12',
              'text-background-opacity': 0.88,
              'text-background-padding': '3px',
              'text-background-shape': 'roundrectangle',
              'border-width': 2,
              'border-color': '#080B12',
              'transition-property': 'opacity, border-color, border-width, width, height',
              'transition-duration': prefersReducedMotion() ? 0 : 180,
            },
          },
          {
            selector: 'node.bridge-node',
            style: {
              'border-style': 'dashed',
              'border-color': '#61C8E8',
              'border-width': 2,
              opacity: 0.92,
            },
          },
          {
            selector: 'node.hovered',
            style: { 'border-color': '#F3F3F8', 'border-width': 3 },
          },
          {
            selector: 'edge',
            style: {
              width: 1.6,
              'line-color': '#35425C',
              'target-arrow-color': '#4C5C7D',
              'target-arrow-shape': 'triangle',
              'arrow-scale': 0.8,
              'curve-style': 'bezier',
              opacity: 0.72,
              label: '',
              color: '#C5CCDB',
              'font-family': 'IBM Plex Mono, monospace',
              'font-size': '9px',
              'text-background-color': '#080B12',
              'text-background-opacity': 0.92,
              'text-background-padding': '2px',
              'text-rotation': 'autorotate',
              'overlay-padding': 6,
              'transition-property': 'opacity, line-color, width',
              'transition-duration': prefersReducedMotion() ? 0 : 180,
            },
          },
          {
            selector: 'edge[type = "related-to"], edge[type = "inspired-by"]',
            style: { 'line-style': 'dashed', 'line-dash-pattern': [6, 4] },
          },
          {
            selector: 'edge[type = "contrasts-with"], edge[type = "contradicts"]',
            style: { 'line-style': 'dotted' },
          },
          {
            selector: 'edge.show-label',
            style: { label: 'data(label)' },
          },
          {
            selector: 'edge.hovered-edge',
            style: {
              'line-color': '#61C8E8',
              'target-arrow-color': '#61C8E8',
              width: 2.5,
              opacity: 1,
              label: 'data(label)',
            },
          },
          { selector: 'node.dimmed', style: { opacity: 0.28 } },
          { selector: 'edge.dimmed', style: { opacity: 0.12 } },
          {
            selector: 'node.selected-focus',
            style: { 'border-color': '#F3F3F8', 'border-width': 3.5, 'z-index': 20 },
          },
          {
            selector: 'node.neighbor-focus',
            style: { opacity: 1, 'border-color': '#61C8E8', 'border-width': 2.5, 'z-index': 15 },
          },
          {
            selector: 'edge.edge-focus',
            style: {
              'line-color': '#9B8CFF',
              'target-arrow-color': '#61C8E8',
              width: 2.6,
              opacity: 1,
              label: 'data(label)',
              'z-index': 14,
            },
          },
          {
            selector: 'node.path-focus',
            style: {
              opacity: 1,
              'border-color': '#62C6A5',
              'border-width': 3.5,
              'z-index': 25,
            },
          },
          {
            selector: 'edge.path-edge',
            style: {
              'line-color': '#62C6A5',
              'target-arrow-color': '#62C6A5',
              width: 3.2,
              opacity: 1,
              label: 'data(label)',
              'z-index': 24,
            },
          },
        ],
      });

      if (initialZoom && initialPan && domainFilter === 'all' && relTypeFilter === 'all' && !query.trim() && !egoCenterId) {
        cy.zoom(initialZoom);
        cy.pan(initialPan);
      } else {
        cy.fit(undefined, fitPadding);
      }

      cy.on('tap', 'node', (evt) => {
        onSelectEdgeRef.current?.(null);
        onSelectRef.current(evt.target.id());
      });

      cy.on('tap', 'edge', (evt) => {
        onSelectRef.current(null);
        onSelectEdgeRef.current?.(evt.target.id());
      });

      cy.on('tap', (evt) => {
        if (evt.target === cy) {
          onSelectRef.current(null);
          onSelectEdgeRef.current?.(null);
        }
      });

      cy.on('mouseover', 'node', (evt) => {
        evt.target.addClass('hovered');
        container.style.cursor = 'pointer';
      });
      cy.on('mouseout', 'node', (evt) => {
        evt.target.removeClass('hovered');
        container.style.cursor = 'grab';
      });
      cy.on('mouseover', 'edge', (evt) => {
        evt.target.addClass('hovered-edge');
        container.style.cursor = 'pointer';
      });
      cy.on('mouseout', 'edge', (evt) => {
        evt.target.removeClass('hovered-edge');
        container.style.cursor = 'grab';
      });

      let vpTimer: number | undefined;
      cy.on('zoom pan', () => {
        if (!cy) return;
        setShowEdgeLabels(cy.zoom() >= 1.2);
        window.clearTimeout(vpTimer);
        vpTimer = window.setTimeout(() => {
          if (cy && onViewportRef.current) {
            onViewportRef.current({ zoom: cy.zoom(), pan: cy.pan() });
          }
        }, 250);
      });

      container.style.cursor = 'grab';
      cyRef.current = cy;
      window.requestAnimationFrame(() => {
        if (cy && !cy.destroyed()) {
          setGraphError(null);
          setShowEdgeLabels(cy.zoom() >= 1.2);
          setGraphReady(true);
        }
      });
    } catch (err) {
      initFailed = true;
      const msg = err instanceof Error ? err.message : 'Unable to initialize interactive graph.';
      window.requestAnimationFrame(() => setGraphError(msg));
    }

    return () => {
      if (!initFailed) cy?.destroy();
      cyRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elements, compact]);

  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;
    if (showEdgeLabels) cy.edges().addClass('show-label');
    else cy.edges().removeClass('show-label');
  }, [showEdgeLabels]);

  // Highlight selected concept, selected edge, or shortest-path result
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;

    cy.elements().removeClass('dimmed selected-focus neighbor-focus edge-focus path-focus path-edge');

    if (highlightedPathIds && highlightedPathIds.length > 0) {
      const pathNodeSet = new Set(highlightedPathIds);
      const pathEdgeSet = new Set(highlightedEdgeIds ?? []);
      const pathNodes = cy.nodes().filter((n) => pathNodeSet.has(n.id()));
      const pathEdges = cy.edges().filter((e) => pathEdgeSet.has(e.id()));
      cy.elements().not(pathNodes).not(pathEdges).addClass('dimmed');
      pathNodes.addClass('path-focus');
      pathEdges.addClass('path-edge');
      if (pathNodes.length > 0) {
        if (prefersReducedMotion()) cy.fit(pathNodes.union(pathEdges), 72);
        else cy.animate({ fit: { eles: pathNodes.union(pathEdges), padding: 72 } }, { duration: 240 });
      }
      return;
    }

    if (selectedEdgeId) {
      const edge = cy.getElementById(selectedEdgeId);
      if (!edge.empty()) {
        const connected = edge.connectedNodes().union(edge);
        cy.elements().not(connected).addClass('dimmed');
        edge.addClass('edge-focus');
        edge.connectedNodes().addClass('neighbor-focus');
      }
      return;
    }

    if (!selectedConceptId) return;
    const targetNode = cy.getElementById(selectedConceptId);
    if (targetNode.empty()) return;
    const neighborhood = targetNode.closedNeighborhood();
    cy.elements().not(neighborhood).addClass('dimmed');
    targetNode.addClass('selected-focus');
    neighborhood.nodes().not(targetNode).addClass('neighbor-focus');
    neighborhood.edges().addClass('edge-focus');
  }, [selectedConceptId, selectedEdgeId, highlightedPathIds, highlightedEdgeIds, graphReady]);

  const handleZoomIn = () => {
    const cy = cyRef.current;
    if (!cy) return;
    const nextZoom = Math.min(cy.maxZoom(), cy.zoom() * 1.25);
    const center = { x: cy.width() / 2, y: cy.height() / 2 };
    if (prefersReducedMotion()) cy.zoom({ level: nextZoom, renderedPosition: center });
    else cy.animate({ zoom: { level: nextZoom, renderedPosition: center } }, { duration: 180 });
  };

  const handleZoomOut = () => {
    const cy = cyRef.current;
    if (!cy) return;
    const nextZoom = Math.max(cy.minZoom(), cy.zoom() / 1.25);
    const center = { x: cy.width() / 2, y: cy.height() / 2 };
    if (prefersReducedMotion()) cy.zoom({ level: nextZoom, renderedPosition: center });
    else cy.animate({ zoom: { level: nextZoom, renderedPosition: center } }, { duration: 180 });
  };

  const handleFit = () => {
    const cy = cyRef.current;
    if (!cy) return;
    const pad = compact ? 32 : cy.width() < 640 ? 26 : 56;
    if (prefersReducedMotion()) cy.fit(undefined, pad);
    else cy.animate({ fit: { eles: cy.elements(), padding: pad } }, { duration: 220 });
  };

  const handleFocusSelected = () => {
    const cy = cyRef.current;
    if (!cy || !selectedConceptId) return;
    const node = cy.getElementById(selectedConceptId);
    if (node.empty()) return;
    const neighborhood = node.closedNeighborhood();
    if (prefersReducedMotion()) cy.fit(neighborhood, 64);
    else cy.animate({ fit: { eles: neighborhood, padding: 64 } }, { duration: 220 });
  };

  if (graphError) {
    return (
      <div className="empty-state" role="alert" style={{ margin: '1rem' }}>
        <h3>Graph renderer unavailable</h3>
        <p className="muted-text">{graphError}</p>
        <p className="muted-text" style={{ fontSize: '0.875rem' }}>
          Use the List view toggle above to browse all concepts and connections.
        </p>
      </div>
    );
  }

  if (nodeCount === 0) {
    return (
      <div className="empty-state" style={{ margin: '2rem auto', maxWidth: '420px' }}>
        <h3>No matching concepts</h3>
        <p className="muted-text">
          Try clearing your search query or adjusting the domain or relationship filters.
        </p>
      </div>
    );
  }

  return (
    <div className="graph-stage">
      {!graphReady && (
        <div
          className="skeleton"
          aria-hidden="true"
          style={{ position: 'absolute', inset: '1rem', zIndex: 5 }}
        />
      )}

      <div
        ref={containerRef}
        className="graph-canvas"
        id="knowverse-cytoscape-canvas"
        role="img"
        aria-label={`Interactive knowledge graph displaying ${nodeCount} published concepts and their verified relationships. Switch to List view for full keyboard navigation.`}
      />

      {!hideLegend && (
        <div className="graph-legend-float" aria-label="Graph domain legend">
          <div className="mono-meta" style={{ fontSize: '0.68rem' }}>
            Domains ({nodeCount} nodes)
          </div>
          <div className="graph-legend-items">
            {visibleDomains.map((d) => (
              <span key={d.id} className="graph-legend-item">
                <span className="domain-dot" style={{ backgroundColor: d.color }} aria-hidden="true" />
                <span>{d.name}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="graph-controls-float" role="group" aria-label="Graph viewport controls">
        <button type="button" className="btn-icon" onClick={handleZoomIn} aria-label="Zoom in" title="Zoom in">
          <ZoomIn size={18} aria-hidden="true" />
        </button>
        <button type="button" className="btn-icon" onClick={handleZoomOut} aria-label="Zoom out" title="Zoom out">
          <ZoomOut size={18} aria-hidden="true" />
        </button>
        {selectedConceptId && (
          <button
            type="button"
            className="btn-icon is-active"
            onClick={handleFocusSelected}
            aria-label="Focus selected concept"
            title="Focus selected concept"
          >
            <LocateFixed size={18} aria-hidden="true" />
          </button>
        )}
        <button type="button" className="btn-icon" onClick={handleFit} aria-label="Fit graph to screen" title="Fit graph to screen">
          <Maximize2 size={18} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="btn-icon"
          onClick={() => {
            onSelectConcept(null);
            onSelectEdge?.(null);
            handleFit();
          }}
          aria-label="Reset graph view"
          title="Reset graph view"
        >
          <RotateCcw size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default KnowledgeGraph;
