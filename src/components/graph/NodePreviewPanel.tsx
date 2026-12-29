import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ExternalLink, Focus, X } from 'lucide-react';
import {
  getConceptById,
  getDomainById,
  getRelationshipsForConcept,
  getSourceById,
} from '../../lib/content/repository';
import {
  RELATIONSHIP_LABELS,
  type KnowledgeConcept,
  type KnowledgeRelationship,
  type KnowledgeSource,
} from '../../types/knowledge';
import { DomainBadge } from '../ui/DomainBadge';
import { BookmarkButton } from '../concepts/BookmarkButton';
import { ShareButton } from '../concepts/ShareButton';

interface NodePreviewPanelProps {
  concept: KnowledgeConcept | null;
  edge?: KnowledgeRelationship | null;
  egoActive?: boolean;
  onToggleEgo?: (conceptId: string) => void;
  onClose: () => void;
  onSelectRelated: (conceptId: string) => void;
}

const EdgeBody: React.FC<{
  edge: KnowledgeRelationship;
  onClose: () => void;
  onSelectRelated: (conceptId: string) => void;
}> = ({ edge, onClose, onSelectRelated }) => {
  const src = getConceptById(edge.sourceConceptId);
  const tgt = getConceptById(edge.targetConceptId);
  const meta = RELATIONSHIP_LABELS[edge.type];
  const citedSources = edge.sources
    .map((id) => getSourceById(id))
    .filter((s): s is KnowledgeSource => Boolean(s));

  return (
    <div className="stack-4">
      <div className="row-between" style={{ alignItems: 'flex-start' }}>
        <div className="stack-2">
          <span className="connection-type-pill">{meta.label}</span>
          <h2 style={{ fontSize: '1.2rem', lineHeight: 1.25 }}>Relationship Inspector</h2>
        </div>
        <button
          type="button"
          className="btn-icon"
          onClick={onClose}
          aria-label="Close relationship inspector"
          style={{ minWidth: 38, minHeight: 38 }}
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="stack-2">
        {src && (
          <button
            type="button"
            className="filter-chip-btn"
            style={{ border: '1px solid var(--border)', background: 'var(--bg)' }}
            onClick={() => onSelectRelated(src.id)}
          >
            <span style={{ color: 'var(--text)', fontWeight: 500 }}>{src.title}</span>
            <span className="mono-meta" style={{ fontSize: '0.65rem' }}>SOURCE</span>
          </button>
        )}
        <div style={{ textAlign: 'center', color: 'var(--secondary)', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
          ↓ {meta.label.toLowerCase()}
        </div>
        {tgt && (
          <button
            type="button"
            className="filter-chip-btn"
            style={{ border: '1px solid var(--border)', background: 'var(--bg)' }}
            onClick={() => onSelectRelated(tgt.id)}
          >
            <span style={{ color: 'var(--text)', fontWeight: 500 }}>{tgt.title}</span>
            <span className="mono-meta" style={{ fontSize: '0.65rem' }}>TARGET</span>
          </button>
        )}
      </div>

      <p style={{ fontSize: '0.9375rem', lineHeight: 1.65 }}>{edge.explanation}</p>

      {citedSources.length > 0 && (
        <div className="stack-2" style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
          <span className="mono-meta">Supporting sources ({citedSources.length})</span>
          {citedSources.map((s) => (
            <a
              key={s.id}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="prose-link"
              style={{ fontSize: '0.84rem', display: 'inline-flex', alignItems: 'center', gap: 5 }}
            >
              <span>{s.title}</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

const PreviewBody: React.FC<{
  concept: KnowledgeConcept;
  egoActive?: boolean;
  onToggleEgo?: (conceptId: string) => void;
  onClose: () => void;
  onSelectRelated: (conceptId: string) => void;
}> = ({ concept, egoActive = false, onToggleEgo, onClose, onSelectRelated }) => {
  const domain = getDomainById(concept.domainId);
  const { outgoing, incoming } = getRelationshipsForConcept(concept.id);
  const totalLinks = outgoing.length + incoming.length;

  return (
    <div className="stack-4">
      <div className="row-between" style={{ alignItems: 'flex-start' }}>
        <div className="stack-2">
          {domain && <DomainBadge domain={domain} />}
          <h2 style={{ fontSize: '1.35rem', lineHeight: 1.2 }}>{concept.title}</h2>
        </div>
        <button
          type="button"
          className="btn-icon"
          onClick={onClose}
          aria-label="Close concept preview"
          style={{ minWidth: 38, minHeight: 38 }}
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <p style={{ fontSize: '0.9375rem', lineHeight: 1.6 }}>{concept.summary}</p>

      <div className="row-wrap">
        <span className="badge">{concept.difficulty}</span>
        <span className="badge">{totalLinks} connections</span>
        <span className="badge">{concept.sources.length} sources</span>
      </div>

      <div className="row-wrap">
        <Link to={`/concepts/${concept.slug}`} className="btn btn-primary" style={{ flex: 1 }}>
          <span>Explore Concept</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
        {onToggleEgo && (
          <button
            type="button"
            className={`btn-icon${egoActive ? ' is-active' : ''}`}
            onClick={() => onToggleEgo(concept.id)}
            aria-label={egoActive ? 'Show full graph' : 'Focus 1-hop neighborhood'}
            title={egoActive ? 'Show full graph' : 'Focus neighborhood'}
            aria-pressed={egoActive}
          >
            <Focus size={17} aria-hidden="true" />
          </button>
        )}
        <BookmarkButton conceptId={concept.id} conceptTitle={concept.title} compact />
        <ShareButton
          title={concept.title}
          description={concept.summary}
          canonicalPath={`/concepts/${concept.slug}`}
          compact
        />
      </div>

      {(outgoing.length > 0 || incoming.length > 0) && (
        <div
          className="stack-3"
          style={{ paddingTop: '1rem', borderTop: '1px solid var(--border)' }}
        >
          <span className="mono-meta">Direct connections (←/→ or tap)</span>
          <div className="stack-2">
            {outgoing.map((rel) => {
              const target = getConceptById(rel.targetConceptId);
              if (!target) return null;
              const targetDomain = getDomainById(target.domainId);
              return (
                <button
                  key={rel.id}
                  type="button"
                  className="filter-chip-btn"
                  onClick={() => onSelectRelated(target.id)}
                  style={{
                    border: '1px solid var(--border)',
                    background: 'var(--bg)',
                    padding: '0.55rem 0.75rem',
                  }}
                >
                  <span className="filter-chip-left">
                    <span
                      className="domain-dot"
                      style={{ backgroundColor: targetDomain?.color ?? '#9185F7' }}
                      aria-hidden="true"
                    />
                    <span style={{ color: 'var(--text)', fontWeight: 500 }}>{target.title}</span>
                  </span>
                  <span className="mono-meta" style={{ fontSize: '0.65rem', flexShrink: 0 }}>
                    {RELATIONSHIP_LABELS[rel.type].label}
                  </span>
                </button>
              );
            })}
            {incoming.map((rel) => {
              const source = getConceptById(rel.sourceConceptId);
              if (!source) return null;
              const sourceDomain = getDomainById(source.domainId);
              return (
                <button
                  key={rel.id}
                  type="button"
                  className="filter-chip-btn"
                  onClick={() => onSelectRelated(source.id)}
                  style={{
                    border: '1px solid var(--border)',
                    background: 'var(--bg)',
                    padding: '0.55rem 0.75rem',
                  }}
                >
                  <span className="filter-chip-left">
                    <span
                      className="domain-dot"
                      style={{ backgroundColor: sourceDomain?.color ?? '#9185F7' }}
                      aria-hidden="true"
                    />
                    <span style={{ color: 'var(--text)', fontWeight: 500 }}>{source.title}</span>
                  </span>
                  <span className="mono-meta" style={{ fontSize: '0.65rem', flexShrink: 0 }}>
                    ← {RELATIONSHIP_LABELS[rel.type].label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export const NodePreviewPanel: React.FC<NodePreviewPanelProps> = ({
  concept,
  edge = null,
  egoActive = false,
  onToggleEgo,
  onClose,
  onSelectRelated,
}) => {
  const active = Boolean(concept || edge);
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, onClose]);

  const content = edge ? (
    <EdgeBody edge={edge} onClose={onClose} onSelectRelated={onSelectRelated} />
  ) : concept ? (
    <PreviewBody
      concept={concept}
      egoActive={egoActive}
      onToggleEgo={onToggleEgo}
      onClose={onClose}
      onSelectRelated={onSelectRelated}
    />
  ) : null;

  const ariaLabel = edge
    ? 'Relationship inspector'
    : concept
      ? `Preview of ${concept.title}`
      : 'Preview panel';

  return (
    <>
      <AnimatePresence>
        {content && (
          <motion.aside
            className="node-preview-desktop"
            aria-label={ariaLabel}
            initial={{ opacity: 1, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 12 }}
            transition={{ duration: 0.16 }}
          >
            {content}
          </motion.aside>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {content && (
          <motion.div
            className="node-preview-sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) onClose();
            }}
          >
            <motion.div
              className="node-preview-sheet"
              role="dialog"
              aria-modal="true"
              aria-label={ariaLabel}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.22 }}
            >
              <div className="sheet-handle" aria-hidden="true" />
              {content}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
