import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Circle, Clock, Route } from 'lucide-react';
import {
  getConceptById,
  getDomainById,
  getLearningPathBySlug,
  getSourceById,
} from '../lib/content/repository';
import { useUserState } from '../app/UserStateContext';
import { useToast } from '../components/ui/ToastProvider';
import { SeoHead } from '../components/layout/SeoHead';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { DomainBadge } from '../components/ui/DomainBadge';
import { CitationList } from '../components/concepts/CitationList';
import { NotFoundPage } from './NotFoundPage';
import type { KnowledgeSource } from '../types/knowledge';

export const PathDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const path = slug ? getLearningPathBySlug(slug) : undefined;
  const { isPathConceptComplete, togglePathConceptComplete } = useUserState();
  const { showToast } = useToast();

  if (!path) return <NotFoundPage />;

  const concepts = path.conceptIds.map((id) => getConceptById(id)).filter((c) => c !== undefined);
  const completedCount = concepts.filter((c) => isPathConceptComplete(path.id, c.id)).length;
  const pct = Math.round((completedCount / Math.max(concepts.length, 1)) * 100);
  const pathSources = path.sources
    .map((id) => getSourceById(id))
    .filter((s): s is KnowledgeSource => Boolean(s));

  return (
    <div className="container" style={{ paddingBlock: 'var(--space-8)' }}>
      <SeoHead
        title={path.title}
        description={path.summary}
        canonicalPath={`/paths/${path.slug}`}
      />
      <Breadcrumbs items={[{ label: 'Learning Paths', to: '/paths' }, { label: path.title }]} />

      <div className="page-header" style={{ paddingTop: 0 }}>
        <div className="row-wrap" style={{ marginBottom: '0.75rem' }}>
          <span className="badge">
            <Route size={12} aria-hidden="true" />
            {concepts.length} steps
          </span>
          <span className="badge">
            <Clock size={12} aria-hidden="true" />
            ~{path.estimatedMinutes} min
          </span>
          <span className="badge">{path.difficulty}</span>
        </div>
        <h1>{path.title}</h1>
        <p>{path.summary}</p>

        <div style={{ maxWidth: 460, marginTop: '1.5rem' }} className="stack-2">
          <div className="row-between">
            <span className="mono-meta">
              Local progress: {completedCount} of {concepts.length} complete
            </span>
            <span className="mono-meta">{pct}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
          {completedCount === concepts.length && concepts.length > 0 && (
            <p style={{ color: 'var(--success)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
              You have completed every concept in this learning path.
            </p>
          )}
        </div>
      </div>

      <div className="two-col-grid" style={{ marginBottom: 'var(--space-10)' }}>
        <div className="surface-card stack-3">
          <h2 style={{ fontSize: '1.15rem' }}>Learning objectives</h2>
          <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text-secondary)' }}>
            {path.objectives.map((obj, idx) => (
              <li key={idx} style={{ marginBottom: '0.35rem', fontSize: '0.9375rem' }}>
                {obj}
              </li>
            ))}
          </ul>
        </div>
        <div className="surface-card stack-3">
          <h2 style={{ fontSize: '1.15rem' }}>Prerequisites</h2>
          <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text-secondary)' }}>
            {path.prerequisites.map((pre, idx) => (
              <li key={idx} style={{ marginBottom: '0.35rem', fontSize: '0.9375rem' }}>
                {pre}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section className="stack-4" aria-labelledby="steps-heading">
        <h2 id="steps-heading">Ordered steps</h2>
        <p className="muted-text" style={{ fontSize: '0.9rem' }}>
          You are never locked into sequence—jump directly to any concept or mark steps reviewed as
          you go.
        </p>

        <ol style={{ listStyle: 'none', margin: 0, padding: 0 }} className="stack-3">
          {concepts.map((concept, idx) => {
            const done = isPathConceptComplete(path.id, concept.id);
            const domain = getDomainById(concept.domainId);

            return (
              <li key={concept.id} className="surface-card">
                <div className="row-between" style={{ flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-start' }}>
                  <div className="stack-2" style={{ flex: '1 1 280px' }}>
                    <div className="row-wrap">
                      <span className="mono-meta">Step {idx + 1}</span>
                      {domain && <DomainBadge domain={domain} showIcon={false} />}
                      <span className="badge">{concept.difficulty}</span>
                    </div>
                    <h3 style={{ fontSize: '1.2rem' }}>{concept.title}</h3>
                    <p style={{ fontSize: '0.9rem' }}>{concept.summary}</p>
                  </div>

                  <div className="row-wrap">
                    <button
                      type="button"
                      className={`btn btn-sm ${done ? 'btn-secondary' : 'btn-ghost'}`}
                      onClick={() => {
                        const nowDone = togglePathConceptComplete(path.id, concept.id);
                        showToast(
                          nowDone ? `Marked “${concept.title}” complete` : `Unmarked “${concept.title}”`,
                          nowDone ? 'success' : 'info',
                        );
                      }}
                      aria-pressed={done}
                    >
                      {done ? (
                        <CheckCircle2 size={16} color="var(--success)" aria-hidden="true" />
                      ) : (
                        <Circle size={16} aria-hidden="true" />
                      )}
                      <span>{done ? 'Completed' : 'Mark complete'}</span>
                    </button>
                    <Link to={`/concepts/${concept.slug}`} className="btn btn-primary btn-sm">
                      Open
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {pathSources.length > 0 && (
        <section className="concept-article-section">
          <h2>Key references</h2>
          <CitationList sources={pathSources} />
        </section>
      )}
    </div>
  );
};
