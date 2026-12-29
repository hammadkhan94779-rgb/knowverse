import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import {
  getConceptById,
  getDomainById,
  getPublishedTimelines,
  getSourceById,
  getTimelineBySlug,
} from '../lib/content/repository';
import type { TimelineEntry } from '../types/knowledge';
import { SeoHead } from '../components/layout/SeoHead';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { NotFoundPage } from './NotFoundPage';

export const TimelinePage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const allTimelines = getPublishedTimelines();
  const timeline = slug ? getTimelineBySlug(slug) : allTimelines[0];
  const [kindFilter, setKindFilter] = useState<TimelineEntry['dateKind'] | 'all'>('all');

  if (!timeline) return <NotFoundPage />;

  const entries =
    kindFilter === 'all' ? timeline.entries : timeline.entries.filter((e) => e.dateKind === kindFilter);

  return (
    <div className="container" style={{ paddingBlock: 'var(--space-8)' }}>
      <SeoHead
        title={timeline.title}
        description={timeline.introduction}
        canonicalPath={`/timeline/${timeline.slug}`}
      />
      <Breadcrumbs items={[{ label: 'Timeline' }, { label: timeline.title }]} />

      <div className="page-header" style={{ paddingTop: 0 }}>
        {allTimelines.length > 1 && (
          <div className="row-wrap" style={{ marginBottom: '1rem' }} role="navigation" aria-label="Choose timeline">
            {allTimelines.map((tl) => (
              <Link
                key={tl.id}
                to={`/timeline/${tl.slug}`}
                className={`pill-filter${tl.id === timeline.id ? ' is-active' : ''}`}
              >
                {tl.title}
              </Link>
            ))}
          </div>
        )}

        <span className="badge" style={{ marginBottom: '0.75rem' }}>
          {timeline.entries.length} documented entries
        </span>
        <h1>{timeline.title}</h1>
        <p>{timeline.introduction}</p>

        <div className="row-wrap" style={{ marginTop: '1.25rem' }} role="group" aria-label="Filter timeline by entry type">
          {(['all', 'publication', 'standard', 'event'] as const).map((k) => (
            <button
              key={k}
              type="button"
              className={`pill-filter${kindFilter === k ? ' is-active' : ''}`}
              onClick={() => setKindFilter(k)}
            >
              {k === 'all' ? 'All types' : `${k}s`}
            </button>
          ))}
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="empty-state">
          <p>No {kindFilter} entries in this timeline.</p>
          <button type="button" className="btn btn-secondary" onClick={() => setKindFilter('all')}>
            Show all entries
          </button>
        </div>
      ) : (
        <ol className="timeline-list" style={{ listStyle: 'none', margin: 0, maxWidth: '820px' }}>
          {entries.map((entry) => {
            const linkedConcepts = entry.linkedConceptIds
              .map((id) => getConceptById(id))
              .filter((c) => c !== undefined);
            const entrySources = entry.sources
              .map((id) => getSourceById(id))
              .filter((s) => s !== undefined);

            return (
              <li key={entry.id} id={entry.id} className="timeline-entry">
                <span className="timeline-marker" aria-hidden="true" />
                <article className="surface-card stack-3">
                  <div className="row-wrap">
                    <span className="mono-meta" style={{ color: 'var(--secondary)', fontWeight: 500 }}>
                      {entry.dateLabel}
                    </span>
                    <span className="badge">{entry.dateKind}</span>
                    <span className="badge">confidence: {entry.dateConfidence}</span>
                  </div>
                  <h2 style={{ fontSize: '1.22rem' }}>{entry.title}</h2>
                  <p style={{ fontSize: '0.9375rem', lineHeight: 1.65 }}>{entry.explanation}</p>
                  {linkedConcepts.length > 0 && (
                    <div className="row-wrap">
                      {linkedConcepts.map((c) => {
                        const dom = getDomainById(c.domainId);
                        return (
                          <Link key={c.id} to={`/concepts/${c.slug}`} className="pill-filter">
                            <span className="domain-dot" style={{ backgroundColor: dom?.color ?? '#9185F7' }} aria-hidden="true" />
                            {c.title}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                  {entrySources.length > 0 && (
                    <div className="row-wrap" style={{ paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
                      {entrySources.map((src) => (
                        <a
                          key={src.id}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="prose-link"
                          style={{ fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                        >
                          <span>{src.title}</span>
                          <ExternalLink size={11} aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  )}
                </article>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
};
