import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronDown, Network } from 'lucide-react';
import {
  getConceptById,
  getConceptBySlug,
  getDomainById,
  getRelationshipsForConcept,
} from '../lib/content/repository';
import { useUserState } from '../app/UserStateContext';
import { SeoHead } from '../components/layout/SeoHead';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { DomainBadge } from '../components/ui/DomainBadge';
import { BookmarkButton, CollectionPickerModal } from '../components/concepts/BookmarkButton';
import { ShareButton } from '../components/concepts/ShareButton';
import { RelationshipCard } from '../components/concepts/RelationshipCard';
import { CitationList } from '../components/concepts/CitationList';
import { ConceptDiagram } from '../components/concepts/ConceptDiagram';
import { GlossaryStrip } from '../components/concepts/GlossaryText';
import { ConceptNotes } from '../components/concepts/ConceptNotes';
import { SuggestCorrectionModal } from '../components/concepts/SuggestCorrectionModal';
import { SatelliteOrbitVisualization } from '../components/concepts/SatelliteOrbitVisualization';
import { RelativitySimulator } from '../components/concepts/RelativitySimulator';
import { NotFoundPage } from './NotFoundPage';

export const ConceptDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const concept = slug ? getConceptBySlug(slug) : undefined;
  const { recordRecentConcept, updateGraphState } = useUserState();
  const [readProgress, setReadProgress] = useState(0);

  useEffect(() => {
    if (!concept) return;
    recordRecentConcept({
      slug: concept.slug,
      title: concept.title,
      domainId: concept.domainId,
    });
  }, [concept, recordRecentConcept]);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setReadProgress(pct);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [slug]);

  const domain = useMemo(() => (concept ? getDomainById(concept.domainId) : undefined), [concept]);
  const subdomain = useMemo(
    () => domain?.subdomains.find((sd) => sd.id === concept?.subdomainId),
    [domain, concept],
  );
  const rels = useMemo(
    () => (concept ? getRelationshipsForConcept(concept.id) : { outgoing: [], incoming: [], all: [] }),
    [concept],
  );

  if (!concept) return <NotFoundPage />;

  const isRelativityGps = concept.slug === 'relativity-and-gps';

  const readingMinutes = Math.max(
    1,
    Math.ceil(
      `${concept.summary} ${concept.beginnerExplanation} ${concept.detailedExplanation} ${concept.howItWorks ?? ''} ${concept.examples.join(' ')} ${concept.applications.join(' ')}`.split(
        /\s+/,
      ).length / 200,
    ),
  );

  const tocItems = [
    ...(isRelativityGps ? [{ id: 'key-insight', label: 'Key insight' }] : []),
    { id: 'overview', label: 'Simple explanation' },
    { id: 'details', label: 'Detailed explanation' },
    ...(isRelativityGps ? [{ id: 'simulator', label: 'Relativity simulator' }] : []),
    ...(concept.howItWorks ? [{ id: 'how-it-works', label: 'How it works' }] : []),
    { id: 'examples', label: 'Examples & applications' },
    ...(concept.historicalContext ? [{ id: 'history', label: 'Historical context' }] : []),
    ...(rels.all.length > 0 ? [{ id: 'connections', label: `Connections (${rels.all.length})` }] : []),
    { id: 'sources', label: `Sources (${concept.sources.length})` },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: concept.title,
    description: concept.summary,
    dateModified: concept.lastReviewed,
    about: domain?.name,
  };

  return (
    <>
      <SeoHead
        title={concept.title}
        description={concept.summary}
        canonicalPath={`/concepts/${concept.slug}`}
        type="article"
        jsonLd={jsonLd}
      />

      {/* Subtle reading progress indicator */}
      <div className="reading-progress-bar" aria-hidden="true">
        <div style={{ transform: `scaleX(${readProgress})` }} />
      </div>

      <div className="container" style={{ paddingBlock: 'var(--space-8)' }}>
        <Breadcrumbs
          items={[
            { label: 'Domains', to: '/domains' },
            ...(domain ? [{ label: domain.name, to: `/domains/${domain.slug}` }] : []),
            ...(subdomain ? [{ label: subdomain.name }] : []),
            { label: concept.title },
          ]}
        />

        <div className="concept-layout">
          <article className="concept-article">
            <header className={`concept-hero-grid${isRelativityGps ? ' has-visual' : ''}`}>
              <div>
                <div className="row-wrap" style={{ marginBottom: '0.875rem' }}>
                  {domain && <DomainBadge domain={domain} />}
                  {subdomain && <span className="badge">{subdomain.name}</span>}
                  <span className="badge">{concept.difficulty}</span>
                  <span className="mono-meta tabular-nums">{readingMinutes} min read</span>
                  {concept.lastReviewed && (
                    <span className="mono-meta">Reviewed {concept.lastReviewed}</span>
                  )}
                </div>

                <h1 className="concept-hero-title">{concept.title}</h1>
                <p className="concept-hero-summary">{concept.summary}</p>

                <div className="concept-action-bar">
                  <BookmarkButton conceptId={concept.id} conceptTitle={concept.title} />
                  <CollectionPickerModal conceptId={concept.id} conceptTitle={concept.title} />
                  <ShareButton
                    title={concept.title}
                    description={concept.summary}
                    canonicalPath={`/concepts/${concept.slug}`}
                  />
                  <Link
                    to="/universe"
                    className="btn btn-ghost"
                    onClick={() => updateGraphState({ selectedConceptId: concept.id })}
                  >
                    <Network size={16} aria-hidden="true" />
                    <span>View in graph</span>
                  </Link>
                </div>
              </div>

              {isRelativityGps && <SatelliteOrbitVisualization variant="hero" />}
            </header>

            {/* Mobile collapsible TOC */}
            <details className="concept-toc-mobile">
              <summary>
                <span>On this page</span>
                <ChevronDown size={16} aria-hidden="true" />
              </summary>
              <nav aria-label="Article table of contents" style={{ padding: '0 0.75rem 0.75rem' }}>
                <ul className="toc-list">
                  {tocItems.map((item) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`}>{item.label}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            </details>

            {/* Key Insight Callout (Reference template for Relativity & GPS) */}
            {isRelativityGps && (
              <section id="key-insight" className="key-insight" aria-labelledby="heading-key-insight">
                <span className="mono-meta" style={{ color: 'var(--primary)' }}>
                  Key insight · Approximate net relativistic effect
                </span>
                <div className="key-insight-headline">
                  <h2 id="heading-key-insight" className="key-insight-stat tabular-nums">
                    about +38
                  </h2>
                  <span className="key-insight-unit">microseconds / day</span>
                </div>
                <p style={{ marginTop: '0.625rem', fontSize: '0.95rem', lineHeight: 1.6 }}>
                  Under a simplified reference model relative to stationary clocks on Earth&apos;s
                  surface, atomic clocks aboard GPS satellites tick faster by roughly 38 μs each
                  day before additional system and engineering adjustments.
                </p>

                <div className="insight-table-wrap">
                  <table className="insight-table">
                    <thead>
                      <tr>
                        <th scope="col">Effect</th>
                        <th scope="col">Approx. daily effect</th>
                        <th scope="col">Meaning</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>General relativity</td>
                        <td className="insight-table-val tabular-nums" style={{ color: '#9B8CFF' }}>
                          +45 μs/day
                        </td>
                        <td>Satellite clocks tick faster because they sit higher in Earth&apos;s gravitational potential.</td>
                      </tr>
                      <tr>
                        <td>Special relativity</td>
                        <td className="insight-table-val tabular-nums" style={{ color: '#E8B66D' }}>
                          −7 μs/day
                        </td>
                        <td>Satellite clocks tick slower due to their orbital motion.</td>
                      </tr>
                      <tr>
                        <td><strong>Combined</strong></td>
                        <td className="insight-table-val tabular-nums" style={{ color: 'var(--secondary)' }}>
                          about +38 μs/day
                        </td>
                        <td>Approximate net effect before other system and engineering details.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p className="muted-text" style={{ marginTop: '0.75rem', fontSize: '0.8rem' }}>
                  These figures are illustrative approximations—not exact constants for every
                  satellite or operating condition. See{' '}
                  <a href="#sources" className="prose-link">
                    NIST &amp; Living Reviews in Relativity sources
                  </a>{' '}
                  below.
                </p>
              </section>
            )}

            {/* Beginner explanation callout */}
            <section id="overview" className="callout-beginner" aria-labelledby="heading-overview">
              <span className="mono-meta" style={{ color: 'var(--secondary)' }}>
                Start simple
              </span>
              <h2 id="heading-overview" style={{ marginTop: '0.35rem', fontSize: '1.35rem' }}>
                Plain-language explanation
              </h2>
              <p style={{ marginTop: '0.625rem', lineHeight: 1.7 }}>
                {concept.beginnerExplanation}
              </p>
            </section>

            {/* Detailed explanation */}
            <section id="details" className="concept-article-section" aria-labelledby="heading-details">
              <h2 id="heading-details">Detailed explanation</h2>
              <p style={{ lineHeight: 1.75 }}>{concept.detailedExplanation}</p>
              {isRelativityGps && (
                <blockquote className="editorial-pullquote">
                  Because light travels roughly 30 centimeters every nanosecond, leaving a
                  relativistic clock offset uncorrected would quickly turn microsecond timing
                  errors into kilometers of positioning drift.
                </blockquote>
              )}
              <GlossaryStrip
                text={`${concept.summary} ${concept.beginnerExplanation} ${concept.detailedExplanation} ${concept.howItWorks ?? ''}`}
              />
              {isRelativityGps ? (
                <SatelliteOrbitVisualization variant="figure" />
              ) : (
                <ConceptDiagram conceptId={concept.id} />
              )}
            </section>

            {/* Interactive Educational Simulator (Relativity & GPS) */}
            {isRelativityGps && <RelativitySimulator />}

            {/* How it works */}
            {concept.howItWorks && (
              <section id="how-it-works" className="concept-article-section" aria-labelledby="heading-how">
                <h2 id="heading-how">How it works</h2>
                <p style={{ lineHeight: 1.75 }}>{concept.howItWorks}</p>
              </section>
            )}

            {/* Examples & Applications */}
            <section id="examples" className="concept-article-section" aria-labelledby="heading-examples">
              <h2 id="heading-examples">Examples &amp; real-world applications</h2>
              <h3 style={{ marginTop: '0.5rem', color: 'var(--text-secondary)', fontSize: '1rem' }}>
                Illustrative examples
              </h3>
              <ul>
                {concept.examples.map((ex, i) => (
                  <li key={i}>{ex}</li>
                ))}
              </ul>

              <h3 style={{ marginTop: '1.5rem', color: 'var(--text-secondary)', fontSize: '1rem' }}>
                Where it is applied
              </h3>
              <ul>
                {concept.applications.map((app, i) => (
                  <li key={i}>{app}</li>
                ))}
              </ul>
            </section>

            {/* Historical context */}
            {concept.historicalContext && (
              <section id="history" className="concept-article-section" aria-labelledby="heading-history">
                <h2 id="heading-history">Historical context</h2>
                <p style={{ lineHeight: 1.75 }}>{concept.historicalContext}</p>
                {concept.relatedPeople && concept.relatedPeople.length > 0 && (
                  <div className="row-wrap" style={{ marginTop: '1rem' }}>
                    <span className="mono-meta">Key figures:</span>
                    {concept.relatedPeople.map((person) => (
                      <span key={person} className="badge">
                        {person}
                      </span>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Knowledge Connections */}
            {rels.all.length > 0 && (
              <section id="connections" className="concept-article-section" aria-labelledby="heading-connections">
                <h2 id="heading-connections">Knowledge connections</h2>
                <p className="muted-text" style={{ marginBottom: '1.25rem' }}>
                  Verified directional relationships linking {concept.title} across Knowverse.
                </p>
                <div className="two-col-grid">
                  {rels.outgoing.map((rel) => {
                    const target = getConceptById(rel.targetConceptId);
                    if (!target) return null;
                    return (
                      <RelationshipCard
                        key={rel.id}
                        relationship={rel}
                        otherConcept={target}
                        otherDomain={getDomainById(target.domainId)}
                        direction="outgoing"
                      />
                    );
                  })}
                  {rels.incoming.map((rel) => {
                    const src = getConceptById(rel.sourceConceptId);
                    if (!src) return null;
                    return (
                      <RelationshipCard
                        key={rel.id}
                        relationship={rel}
                        otherConcept={src}
                        otherDomain={getDomainById(src.domainId)}
                        direction="incoming"
                      />
                    );
                  })}
                </div>
              </section>
            )}

            {/* Personal Local Notes */}
            <ConceptNotes conceptId={concept.id} conceptTitle={concept.title} />

            {/* Sources & References */}
            <section id="sources" className="concept-article-section" aria-labelledby="heading-sources">
              <div className="row-between" style={{ flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                <h2 id="heading-sources" style={{ marginBottom: 0 }}>Sources &amp; references</h2>
                <SuggestCorrectionModal conceptTitle={concept.title} conceptSlug={concept.slug} />
              </div>
              <p className="muted-text" style={{ marginBottom: '1rem', fontSize: '0.9rem' }}>
                Facts and relationships on this page are grounded in the primary and authoritative
                references listed below.
              </p>
              <CitationList sources={concept.sources} />
            </section>

            {/* Back to graph action */}
            <div className="concept-article-section">
              <div className="row-wrap">
                <Link
                  to="/universe"
                  className="btn btn-secondary"
                  onClick={() => updateGraphState({ selectedConceptId: concept.id })}
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  Back to Knowledge Graph
                </Link>
                {domain && (
                  <Link to={`/domains/${domain.slug}`} className="btn btn-ghost">
                    More in {domain.name}
                  </Link>
                )}
              </div>
            </div>
          </article>

          {/* Desktop sticky TOC */}
          <aside className="concept-toc-desktop" aria-label="On this page">
            <div className="mono-meta" style={{ marginBottom: '0.75rem' }}>
              Contents
            </div>
            <ul className="toc-list">
              {tocItems.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`}>{item.label}</a>
                </li>
              ))}
            </ul>
            {concept.tags.length > 0 && (
              <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                <div className="mono-meta" style={{ marginBottom: '0.5rem' }}>
                  Topics
                </div>
                <div className="row-wrap">
                  {concept.tags.map((tag) => (
                    <Link
                      key={tag}
                      to={`/search?q=${encodeURIComponent(tag)}`}
                      className="badge"
                    >
                      {tag}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </>
  );
};
