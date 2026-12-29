import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Network, Search } from 'lucide-react';
import {
  getConceptById,
  getConceptsByDomain,
  getCrossDomainRelationshipsForDomain,
  getDomainById,
  getDomainBySlug,
} from '../lib/content/repository';
import { RELATIONSHIP_LABELS } from '../types/knowledge';
import { SeoHead } from '../components/layout/SeoHead';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { DomainIcon } from '../components/ui/DomainIcon';
import { DomainBadge } from '../components/ui/DomainBadge';
import { NotFoundPage } from './NotFoundPage';

export const DomainDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const domain = slug ? getDomainBySlug(slug) : undefined;
  const [subdomainFilter, setSubdomainFilter] = useState<string>('all');
  const [query, setQuery] = useState('');

  const concepts = useMemo(() => (domain ? getConceptsByDomain(domain.id) : []), [domain]);
  const crossLinks = useMemo(
    () => (domain ? getCrossDomainRelationshipsForDomain(domain.id) : []),
    [domain],
  );

  const filteredConcepts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return concepts.filter((c) => {
      const sdOk = subdomainFilter === 'all' || c.subdomainId === subdomainFilter;
      const qOk =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q));
      return sdOk && qOk;
    });
  }, [concepts, subdomainFilter, query]);

  if (!domain) return <NotFoundPage />;

  return (
    <div className="container" style={{ paddingBlock: 'var(--space-8)' }}>
      <SeoHead
        title={`${domain.name} Domain`}
        description={domain.description}
        canonicalPath={`/domains/${domain.slug}`}
        noindex={concepts.length === 0}
      />
      <Breadcrumbs items={[{ label: 'Domains', to: '/domains' }, { label: domain.name }]} />

      <div className="page-header" style={{ paddingTop: 0 }}>
        <div className="row-wrap" style={{ gap: '0.875rem', marginBottom: '0.75rem' }}>
          <div className="domain-icon-wrap" style={{ width: 48, height: 48 }}>
            <DomainIcon icon={domain.icon} size={24} color={domain.color} />
          </div>
          <span className="badge">
            <span className="domain-dot" style={{ backgroundColor: domain.color }} aria-hidden="true" />
            {concepts.length > 0
              ? `${concepts.length} published ${concepts.length === 1 ? 'concept' : 'concepts'}`
              : 'Planned expansion'}
          </span>
        </div>
        <h1>{domain.name}</h1>
        <p>{domain.description}</p>
        {concepts.length > 0 && (
          <div className="concept-action-bar">
            <Link to="/universe" className="btn btn-primary">
              <Network size={16} aria-hidden="true" />
              Explore in Universe
            </Link>
          </div>
        )}
      </div>

      {concepts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <DomainIcon icon={domain.icon} size={22} color={domain.color} />
          </div>
          <h2>Content for {domain.name} is planned next</h2>
          <p className="muted-text" style={{ maxWidth: '54ch' }}>
            Following Knowverse&apos;s editorial policy, we publish concepts only after primary-source
            verification and relationship review. No placeholder articles are shown here.
          </p>
          <div className="row-wrap" style={{ marginTop: '0.5rem' }}>
            <Link to="/domains/technology" className="btn btn-primary">
              Explore Technology slice
            </Link>
            <Link to="/universe" className="btn btn-secondary">
              Open Knowledge Graph
            </Link>
          </div>
        </div>
      ) : (
        <div className="stack-6">
          {/* Subdomain filter & search within domain */}
          <div className="row-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
            <div className="row-wrap" role="group" aria-label="Filter by subdomain">
              <button
                type="button"
                className={`pill-filter${subdomainFilter === 'all' ? ' is-active' : ''}`}
                onClick={() => setSubdomainFilter('all')}
              >
                All ({concepts.length})
              </button>
              {domain.subdomains.map((sd) => {
                const cnt = concepts.filter((c) => c.subdomainId === sd.id).length;
                return (
                  <button
                    key={sd.id}
                    type="button"
                    className={`pill-filter${subdomainFilter === sd.id ? ' is-active' : ''}`}
                    onClick={() => setSubdomainFilter(sd.id)}
                  >
                    {sd.name} ({cnt})
                  </button>
                );
              })}
            </div>

            <div style={{ position: 'relative', width: 'min(300px, 100%)' }}>
              <Search
                size={15}
                color="var(--muted)"
                aria-hidden="true"
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
              />
              <input
                type="search"
                className="input"
                style={{ paddingLeft: 36 }}
                placeholder={`Search ${domain.name}...`}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={`Search within ${domain.name}`}
              />
            </div>
          </div>

          {filteredConcepts.length === 0 ? (
            <div className="empty-state">
              <p>No concepts match “{query}”.</p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setQuery('');
                  setSubdomainFilter('all');
                }}
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="three-col-grid">
              {filteredConcepts.map((c) => (
                <Link key={c.id} to={`/concepts/${c.slug}`} className="surface-card stack-3">
                  <div className="row-wrap">
                    <span className="badge">{c.difficulty}</span>
                    <span className="badge">{c.sources.length} sources</span>
                  </div>
                  <h3>{c.title}</h3>
                  <p style={{ fontSize: '0.9rem', flex: 1 }}>{c.summary}</p>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      color: 'var(--secondary)',
                      fontSize: '0.85rem',
                      fontWeight: 500,
                    }}
                  >
                    Read concept <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          )}

          {/* Verified cross-domain bridges */}
          {crossLinks.length > 0 && (
            <section style={{ marginTop: 'var(--space-10)', paddingTop: 'var(--space-8)', borderTop: '1px solid var(--border)' }}>
              <h2 style={{ marginBottom: '0.5rem' }}>Cross-domain connections</h2>
              <p className="muted-text" style={{ marginBottom: '1.5rem' }}>
                Verified links connecting {domain.name} concepts with other disciplines.
              </p>
              <div className="two-col-grid">
                {crossLinks.map((rel) => {
                  const src = getConceptById(rel.sourceConceptId);
                  const tgt = getConceptById(rel.targetConceptId);
                  if (!src || !tgt) return null;
                  const srcDom = getDomainById(src.domainId);
                  const tgtDom = getDomainById(tgt.domainId);
                  const linkTarget = src.domainId === domain.id ? tgt : src;
                  return (
                    <Link
                      key={rel.id}
                      to={`/concepts/${linkTarget.slug}`}
                      className="surface-card connection-card"
                    >
                      <div className="row-wrap">
                        {srcDom && <DomainBadge domain={srcDom} showIcon={false} />}
                        <span className="connection-type-pill">
                          {RELATIONSHIP_LABELS[rel.type].label}
                        </span>
                        {tgtDom && <DomainBadge domain={tgtDom} showIcon={false} />}
                      </div>
                      <div className="connection-endpoints">
                        <span>{src.title}</span>
                        <ArrowRight size={14} color="var(--muted)" aria-hidden="true" />
                        <span>{tgt.title}</span>
                      </div>
                      <p style={{ fontSize: '0.875rem' }}>{rel.explanation}</p>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
