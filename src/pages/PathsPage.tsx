import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Route } from 'lucide-react';
import { getPublishedLearningPaths } from '../lib/content/repository';
import { useUserState } from '../app/UserStateContext';
import { SeoHead } from '../components/layout/SeoHead';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';

export const PathsPage: React.FC = () => {
  const paths = getPublishedLearningPaths();
  const { state } = useUserState();

  return (
    <div className="container" style={{ paddingBlock: 'var(--space-8)' }}>
      <SeoHead
        title="Learning Paths"
        description="Structured, flexible learning progressions connecting Knowverse concepts together with local browser progress tracking."
        canonicalPath="/paths"
      />
      <Breadcrumbs items={[{ label: 'Learning Paths' }]} />

      <div className="page-header" style={{ paddingTop: 0 }}>
        <h1>Learning paths</h1>
        <p>
          Follow a curated sequence of reviewed concepts to build durable understanding across
          disciplines. You can open any concept in any order—progress is stored locally in your
          browser.
        </p>
      </div>

      <div className="two-col-grid">
        {paths.map((path) => {
          const completed = (state.completedPathConcepts[path.id] ?? []).filter((id) =>
            path.conceptIds.includes(id),
          ).length;
          const pct = Math.round((completed / Math.max(path.conceptIds.length, 1)) * 100);

          return (
            <Link key={path.id} to={`/paths/${path.slug}`} className="surface-card stack-4">
              <div className="row-wrap">
                <span className="badge">
                  <Route size={12} aria-hidden="true" />
                  {path.conceptIds.length} concepts
                </span>
                <span className="badge">
                  <Clock size={12} aria-hidden="true" />
                  {path.estimatedMinutes} min
                </span>
                <span className="badge">{path.difficulty}</span>
              </div>

              <div className="stack-2">
                <h2 style={{ fontSize: '1.35rem' }}>{path.title}</h2>
                <p>{path.summary}</p>
              </div>

              <div className="stack-2" style={{ marginTop: 'auto' }}>
                <div className="row-between">
                  <span className="mono-meta">
                    {completed}/{path.conceptIds.length} completed
                  </span>
                  <span className="mono-meta">{pct}%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>

              <span style={{ color: 'var(--secondary)', fontSize: '0.875rem', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                Open path <ArrowRight size={15} aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
