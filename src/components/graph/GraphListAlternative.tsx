import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  getConceptById,
  getDomainById,
  getRelationshipsForConcept,
} from '../../lib/content/repository';
import {
  RELATIONSHIP_LABELS,
  type KnowledgeConcept,
  type KnowledgeDomain,
} from '../../types/knowledge';
import { DomainBadge } from '../ui/DomainBadge';

interface GraphListAlternativeProps {
  concepts: KnowledgeConcept[];
  domains: KnowledgeDomain[];
  onSelectConcept?: (conceptId: string) => void;
}

export const GraphListAlternative: React.FC<GraphListAlternativeProps> = ({
  concepts,
  domains,
  onSelectConcept,
}) => {
  const domainMap = new Map(domains.map((d) => [d.id, d]));

  if (concepts.length === 0) {
    return (
      <div className="empty-state" style={{ margin: '1rem' }}>
        <h3>No matching concepts</h3>
        <p className="muted-text">Adjust your search query or domain filter.</p>
      </div>
    );
  }

  return (
    <div className="graph-list-view" role="region" aria-label="Accessible list view of knowledge graph">
      <div className="stack-4" style={{ maxWidth: '920px', margin: '0 auto' }}>
        <p className="muted-text" style={{ fontSize: '0.875rem' }}>
          Accessible tree/list alternative showing {concepts.length} published concepts and their
          direct typed connections.
        </p>

        {concepts.map((concept) => {
          const dom = domainMap.get(concept.domainId);
          const { outgoing, incoming } = getRelationshipsForConcept(concept.id);

          return (
            <article key={concept.id} className="surface-card stack-3">
              <div className="row-between" style={{ flexWrap: 'wrap' }}>
                <div className="stack-2">
                  {dom && <DomainBadge domain={dom} />}
                  <h3 style={{ fontSize: '1.2rem' }}>{concept.title}</h3>
                </div>
                <div className="row-wrap">
                  {onSelectConcept && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onSelectConcept(concept.id)}
                    >
                      Preview
                    </button>
                  )}
                  <Link to={`/concepts/${concept.slug}`} className="btn btn-primary btn-sm">
                    Explore
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <p style={{ fontSize: '0.9rem' }}>{concept.summary}</p>

              {(outgoing.length > 0 || incoming.length > 0) && (
                <ul
                  style={{
                    listStyle: 'none',
                    margin: 0,
                    padding: '0.75rem 0 0',
                    borderTop: '1px solid var(--border)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.45rem',
                  }}
                >
                  {outgoing.map((rel) => {
                    const target = getConceptById(rel.targetConceptId);
                    if (!target) return null;
                    const tDom = getDomainById(target.domainId);
                    return (
                      <li key={rel.id}>
                        <Link to={`/concepts/${target.slug}`} className="pill-filter">
                          <span
                            className="domain-dot"
                            style={{ backgroundColor: tDom?.color ?? '#9185F7' }}
                            aria-hidden="true"
                          />
                          <span>
                            {RELATIONSHIP_LABELS[rel.type].label}: {target.title}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                  {incoming.map((rel) => {
                    const src = getConceptById(rel.sourceConceptId);
                    if (!src) return null;
                    const sDom = getDomainById(src.domainId);
                    return (
                      <li key={rel.id}>
                        <Link to={`/concepts/${src.slug}`} className="pill-filter">
                          <span
                            className="domain-dot"
                            style={{ backgroundColor: sDom?.color ?? '#9185F7' }}
                            aria-hidden="true"
                          />
                          <span>
                            ← {RELATIONSHIP_LABELS[rel.type].label} ({src.title})
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
