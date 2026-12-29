import React from 'react';
import { ExternalLink } from 'lucide-react';
import type { ConceptSourceRef, KnowledgeSource } from '../../types/knowledge';

interface CitationListProps {
  sources: (ConceptSourceRef | KnowledgeSource)[];
}

export const CitationList: React.FC<CitationListProps> = ({ sources }) => (
  <ol className="stack-3" style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text-secondary)' }}>
    {sources.map((src, idx) => (
      <li key={`${src.url}-${idx}`} style={{ fontSize: '0.9rem' }}>
        <a
          href={src.url}
          target="_blank"
          rel="noopener noreferrer"
          className="prose-link"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', flexWrap: 'wrap' }}
        >
          <span>{src.title}</span>
          <ExternalLink size={13} aria-hidden="true" />
        </a>
        <div className="muted-text" style={{ fontSize: '0.8125rem', marginTop: '0.15rem' }}>
          {src.publisher} · {src.sourceType}
          {'tier' in src ? ` · Tier ${src.tier}` : ''}
          {src.accessedAt ? ` · Accessed ${src.accessedAt}` : ''}
        </div>
      </li>
    ))}
  </ol>
);
