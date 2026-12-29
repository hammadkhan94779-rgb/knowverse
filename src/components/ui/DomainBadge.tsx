import React from 'react';
import type { KnowledgeDomain } from '../../types/knowledge';
import { DomainIcon } from './DomainIcon';

interface DomainBadgeProps {
  domain: Pick<KnowledgeDomain, 'name' | 'color' | 'icon'>;
  showIcon?: boolean;
}

export const DomainBadge: React.FC<DomainBadgeProps> = ({ domain, showIcon = true }) => (
  <span className="badge">
    <span className="domain-dot" style={{ backgroundColor: domain.color }} aria-hidden="true" />
    {showIcon && <DomainIcon icon={domain.icon} size={13} color={domain.color} />}
    <span>{domain.name}</span>
  </span>
);
