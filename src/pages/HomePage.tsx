import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Clock, Compass, RefreshCw, Route } from 'lucide-react';
import {
  getConceptById,
  getContentStats,
  getDomainById,
  getDomainConceptCount,
  getFeaturedRelationships,
  getPublishedDomains,
  getPublishedLearningPaths,
  getPublishedTimelines,
  pickRandomDiscovery,
  type DiscoveryPick,
} from '../lib/content/repository';
import { RELATIONSHIP_LABELS } from '../types/knowledge';
import { SeoHead } from '../components/layout/SeoHead';
import { DomainIcon } from '../components/ui/DomainIcon';
import { DomainBadge } from '../components/ui/DomainBadge';

// Lightweight static SVG constellation preview on homepage so Cytoscape bundle stays lazy-loaded for /universe
const HeroGraphPreview: React.FC = () => (
  <Link
    to="/universe"
    className="hero-preview-frame"
    aria-label="Open interactive Knowverse Knowledge Universe graph"
  >
    <svg
      className="hero-preview-svg"
      viewBox="0 0 560 360"
      role="img"
      aria-label="Preview of connected concepts across Science, Technology, Mathematics, Philosophy, Psychology, and History"
    >
      <defs>
        <radialGradient id="kvGlow" cx="50%" cy="48%" r="45%">
          <stop offset="0%" stopColor="#9185F7" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#0B0D14" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="560" height="360" fill="#0B0D14" />
      <rect width="560" height="360" fill="url(#kvGlow)" />

      {/* Verified cross-disciplinary edges */}
      <g stroke="#4A5778" strokeWidth="1.75">
        <line x1="110" y1="95" x2="275" y2="115" />
        <line x1="110" y1="95" x2="145" y2="235" />
        <line x1="275" y1="115" x2="430" y2="95" />
        <line x1="275" y1="115" x2="365" y2="220" />
        <line x1="275" y1="115" x2="145" y2="235" />
        <line x1="430" y1="95" x2="365" y2="220" />
        <line x1="430" y1="95" x2="475" y2="215" />
        <line x1="145" y1="235" x2="265" y2="285" />
        <line x1="365" y1="220" x2="265" y2="285" />
        <line x1="365" y1="220" x2="475" y2="215" />
        <line x1="110" y1="95" x2="265" y2="285" strokeDasharray="3 4" />
        <line x1="275" y1="115" x2="265" y2="285" />
      </g>

      {/* Nodes */}
      <g>
        <circle cx="110" cy="95" r="14" fill="#D8B477" stroke="#0B0D14" strokeWidth="3" />
        <text x="110" y="128" fill="#E4E6F2" fontSize="11.5" fontFamily="Inter, sans-serif" textAnchor="middle">Formal Logic</text>

        <circle cx="275" cy="115" r="21" fill="#65A9E8" stroke="#0B0D14" strokeWidth="3" />
        <text x="275" y="154" fill="#F3F2FA" fontSize="12.5" fontWeight="600" fontFamily="Space Grotesk, sans-serif" textAnchor="middle">Artificial Intelligence</text>

        <circle cx="430" cy="95" r="15" fill="#B6A2E8" stroke="#0B0D14" strokeWidth="3" />
        <text x="430" y="128" fill="#E4E6F2" fontSize="11.5" fontFamily="Inter, sans-serif" textAnchor="middle">Working Memory</text>

        <circle cx="145" cy="235" r="16" fill="#65A9E8" stroke="#0B0D14" strokeWidth="3" />
        <text x="145" y="270" fill="#E4E6F2" fontSize="11.5" fontFamily="Inter, sans-serif" textAnchor="middle">Boolean Logic</text>

        <circle cx="365" cy="220" r="16" fill="#65A9E8" stroke="#0B0D14" strokeWidth="3" />
        <text x="365" y="254" fill="#E4E6F2" fontSize="11.5" fontFamily="Inter, sans-serif" textAnchor="middle">Transformers</text>

        <circle cx="265" cy="285" r="17" fill="#58BDAE" stroke="#0B0D14" strokeWidth="3" />
        <text x="265" y="320" fill="#E4E6F2" fontSize="11.5" fontFamily="Inter, sans-serif" textAnchor="middle">Information Theory</text>

        <circle cx="475" cy="215" r="14" fill="#DB8B86" stroke="#0B0D14" strokeWidth="3" />
        <text x="475" y="248" fill="#E4E6F2" fontSize="11.5" fontFamily="Inter, sans-serif" textAnchor="middle">Birth of the Web</text>
      </g>
    </svg>
    <div className="hero-preview-footer">
      <span>Interactive map · Pan, zoom &amp; explore</span>
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          color: 'var(--secondary)',
          fontWeight: 500,
          whiteSpace: 'nowrap',
          flexShrink: 0,
        }}
      >
        Open Universe <ArrowRight size={15} aria-hidden="true" />
      </span>
    </div>
  </Link>
);

export const HomePage: React.FC = () => {
  const stats = getContentStats();
  const domains = getPublishedDomains();
  const featured = getFeaturedRelationships().slice(0, 6);
  const paths = getPublishedLearningPaths();
  const timelines = getPublishedTimelines();

  const [discovery, setDiscovery] = useState<DiscoveryPick | null>(() => {
    const first = getConceptById('relativity-and-gps');
    if (first) {
      return {
        kind: 'concept',
        id: `concept-${first.id}`,
        title: first.title,
        category: 'Concept · Science',
        summary: first.summary,
        href: `/concepts/${first.slug}`,
        accentColor: '#9185F7',
      };
    }
    return pickRandomDiscovery();
  });

  const handleShuffle = () => {
    const next = pickRandomDiscovery(discovery?.id);
    if (next) setDiscovery(next);
  };

  return (
    <>
      <SeoHead
        title="Knowverse — The Universe of Human Knowledge"
        description="Explore ideas, discover verified connections, and understand the world through an interactive knowledge graph, structured concept pages, learning paths, and timelines."
        canonicalPath="/"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'Knowverse',
          description: 'Explore ideas. Discover connections. Understand the world.',
        }}
      />

      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-grid">
          <motion.div
            initial={{ opacity: 1, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
          >
            <h1 className="hero-title">Everything is connected. Discover how.</h1>
            <p className="hero-subtitle">
              Explore ideas, discoveries, and verified relationships that shape our understanding.
              Start with a domain, walk a guided path, or navigate the live knowledge graph.
            </p>
            <div className="hero-actions">
              <Link to="/universe" className="btn btn-primary" id="hero-explore-cta">
                Explore the Universe
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link to="/discover" className="btn btn-secondary" id="hero-discover-cta">
                <Compass size={17} aria-hidden="true" />
                Discover Something
              </Link>
            </div>
            <div className="hero-stats" aria-label="Published content counts">
              <div>
                <div className="hero-stat-value">{stats.concepts}</div>
                <div className="hero-stat-label">Reviewed concepts</div>
              </div>
              <div>
                <div className="hero-stat-value">{stats.relationships}</div>
                <div className="hero-stat-label">Typed relationships</div>
              </div>
              <div>
                <div className="hero-stat-value">{stats.sources}</div>
                <div className="hero-stat-label">Verified sources</div>
              </div>
              <div>
                <div className="hero-stat-value">{stats.activeDomains}/{stats.totalDomains}</div>
                <div className="hero-stat-label">Active domains</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 1, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
          >
            <HeroGraphPreview />
          </motion.div>
        </div>
      </section>

      {/* Ten Knowledge Domains */}
      <section className="page-section">
        <div className="container">
          <div className="section-heading-row">
            <div>
              <h2>Explore knowledge domains</h2>
              <p>
                Ten core disciplines organize the Knowverse roadmap. Counts always reflect real
                published concepts—never placeholder statistics.
              </p>
            </div>
            <Link to="/domains" className="btn btn-ghost">
              All domains <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="domain-grid">
            {domains.map((domain) => {
              const count = getDomainConceptCount(domain.id);
              return (
                <Link
                  key={domain.id}
                  to={`/domains/${domain.slug}`}
                  className="surface-card domain-card"
                >
                  <div className="domain-card-top">
                    <div className="domain-icon-wrap">
                      <DomainIcon icon={domain.icon} size={19} color={domain.color} />
                    </div>
                    <span className="domain-count">
                      {count > 0 ? `${count} ${count === 1 ? 'concept' : 'concepts'}` : 'Planned'}
                    </span>
                  </div>
                  <h3>{domain.name}</h3>
                  <p>{domain.description}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <hr className="section-divider" />

      {/* Featured Cross-Disciplinary Connections */}
      <section className="page-section">
        <div className="container">
          <div className="section-heading-row">
            <div>
              <h2>Featured connections</h2>
              <p>
                Every edge in Knowverse is a first-class record explaining how two ideas influence,
                depend on, or illuminate each other—backed by primary sources.
              </p>
            </div>
            <Link to="/universe" className="btn btn-ghost">
              View in graph <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="two-col-grid">
            {featured.map((rel) => {
              const src = getConceptById(rel.sourceConceptId);
              const tgt = getConceptById(rel.targetConceptId);
              if (!src || !tgt) return null;
              const srcDomain = getDomainById(src.domainId);
              const tgtDomain = getDomainById(tgt.domainId);

              return (
                <Link
                  key={rel.id}
                  to={`/concepts/${src.slug}`}
                  className="surface-card connection-card"
                >
                  <div className="row-wrap">
                    {srcDomain && <DomainBadge domain={srcDomain} showIcon={false} />}
                    <span className="connection-type-pill">{RELATIONSHIP_LABELS[rel.type].label}</span>
                    {tgtDomain && <DomainBadge domain={tgtDomain} showIcon={false} />}
                  </div>
                  <div className="connection-endpoints">
                    <span>{src.title}</span>
                    <ArrowRight size={15} color="var(--muted)" aria-hidden="true" />
                    <span>{tgt.title}</span>
                  </div>
                  <p style={{ fontSize: '0.9rem', lineHeight: 1.55 }}>{rel.explanation}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <hr className="section-divider" />

      {/* Learning Paths & Timeline */}
      <section className="page-section">
        <div className="container">
          <div className="section-heading-row">
            <div>
              <h2>Guided learning paths</h2>
              <p>
                Structured progressions linking concepts together—open any step in any order and
                track progress locally in your browser.
              </p>
            </div>
            <Link to="/paths" className="btn btn-ghost">
              All paths <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="three-col-grid">
            {paths.map((path) => (
              <Link key={path.id} to={`/paths/${path.slug}`} className="surface-card stack-3">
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
                <h3>{path.title}</h3>
                <p style={{ fontSize: '0.9rem', flex: 1 }}>{path.summary}</p>
                <span style={{ color: 'var(--secondary)', fontSize: '0.875rem', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  Start path <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            ))}

            {timelines[0] && (
              <Link
                to={`/timeline/${timelines[0].slug}`}
                className="surface-card stack-3"
              >
                <div className="row-wrap">
                  <span className="badge">
                    <span className="domain-dot" style={{ backgroundColor: '#DB8B86' }} aria-hidden="true" />
                    Timeline
                  </span>
                  <span className="badge">{timelines[0].entries.length} milestones</span>
                </div>
                <h3>{timelines[0].title}</h3>
                <p style={{ fontSize: '0.9rem', flex: 1 }}>{timelines[0].introduction}</p>
                <span style={{ color: 'var(--secondary)', fontSize: '0.875rem', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  Explore timeline <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Random Discovery Band */}
      {discovery && (
        <section className="page-section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="discovery-band">
              <div className="stack-3">
                <span className="mono-meta" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span
                    className="domain-dot"
                    style={{ backgroundColor: discovery.accentColor }}
                    aria-hidden="true"
                  />
                  Random Discovery · {discovery.category}
                </span>
                <h2>{discovery.title}</h2>
                <p style={{ maxWidth: '60ch' }}>{discovery.summary}</p>
              </div>
              <div className="row-wrap">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleShuffle}
                  id="home-shuffle-discovery"
                >
                  <RefreshCw size={16} aria-hidden="true" />
                  Shuffle
                </button>
                <Link to={discovery.href} className="btn btn-primary">
                  Explore
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
};
