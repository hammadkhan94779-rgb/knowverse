import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  RELATIONSHIP_LABELS,
  type KnowledgeConcept,
  type KnowledgeDomain,
  type KnowledgeRelationship,
} from '../../types/knowledge';
import { DomainBadge } from '../ui/DomainBadge';

interface RelationshipCardProps {
  relationship: KnowledgeRelationship;
  otherConcept: KnowledgeConcept;
  otherDomain?: KnowledgeDomain;
  direction: 'outgoing' | 'incoming';
}

export const RelationshipCard: React.FC<RelationshipCardProps> = ({
  relationship,
  otherConcept,
  otherDomain,
  direction,
}) => {
  const meta = RELATIONSHIP_LABELS[relationship.type];

  return (
    <Link to={`/concepts/${otherConcept.slug}`} className="surface-card connection-card">
      <div className="row-between" style={{ flexWrap: 'wrap' }}>
        <span className="connection-type-pill">
          {direction === 'outgoing' ? `${meta.label} →` : `← ${meta.label} (from)`}
        </span>
        {otherDomain && <DomainBadge domain={otherDomain} showIcon={false} />}
      </div>
      <div className="row-between">
        <h3 style={{ color: 'var(--text)' }}>{otherConcept.title}</h3>
        <ArrowRight size={16} color="var(--muted)" aria-hidden="true" />
      </div>
      <p style={{ fontSize: '0.875rem', lineHeight: 1.55 }}>{relationship.explanation}</p>
    </Link>
  );
};
