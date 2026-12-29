import React from 'react';
import { Link } from 'react-router-dom';
import { getAllSources, getContentStats } from '../lib/content/repository';
import { SeoHead } from '../components/layout/SeoHead';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { CitationList } from '../components/concepts/CitationList';

export const AboutPage: React.FC = () => {
  const stats = getContentStats();
  return (
    <div className="container" style={{ paddingBlock: 'var(--space-8)', maxWidth: '820px' }}>
      <SeoHead
        title="About Knowverse"
        description="Learn Knowverse's mission, editorial principles, and local-first architecture."
        canonicalPath="/about"
      />
      <Breadcrumbs items={[{ label: 'About' }]} />
      <article className="stack-6">
        <div className="page-header" style={{ paddingTop: 0, marginBottom: 0 }}>
          <h1>About Knowverse</h1>
          <p>
            Explore ideas. Discover connections. Understand the world. Knowverse is an editorial,
            interactive knowledge exploration platform designed to show how concepts relate across
            disciplines.
          </p>
        </div>

        <section className="stack-3">
          <h2>Product principles</h2>
          <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text-secondary)' }} className="stack-2">
            <li><strong>Exploration before searching:</strong> browse domains, timelines, and graphs without needing a query first.</li>
            <li><strong>Connections as first-class content:</strong> every edge explains the exact relationship type and cites sources.</li>
            <li><strong>Accuracy before quantity:</strong> currently {stats.concepts} reviewed concepts, {stats.relationships} typed relationships, and {stats.sources} verified sources—zero fabricated entries.</li>
            <li><strong>Mobile is first-class:</strong> every task works by tap and keyboard without relying on hover.</li>
          </ul>
        </section>

        <section className="stack-3">
          <h2>Current MVP scope</h2>
          <p>
            This release runs entirely static-first with zero tracking and no required user account.
            Bookmarks, custom collections, reading progress, and recent history stay safely in your
            browser&apos;s local storage and can be exported as JSON at any time.
          </p>
          <div className="row-wrap">
            <Link to="/sources" className="btn btn-secondary">Read our research policy</Link>
            <Link to="/universe" className="btn btn-primary">Explore the Universe</Link>
          </div>
        </section>
      </article>
    </div>
  );
};

export const SourcesPage: React.FC = () => {
  const sources = getAllSources();
  const tierA = sources.filter((s) => s.tier === 'A').length;
  const tierB = sources.filter((s) => s.tier === 'B').length;

  return (
    <div className="container" style={{ paddingBlock: 'var(--space-8)', maxWidth: '900px' }}>
      <SeoHead
        title="Sources & Research Policy"
        description="Knowverse's editorial source hierarchy (Tier A–E) and complete registry of verified references."
        canonicalPath="/sources"
      />
      <Breadcrumbs items={[{ label: 'Sources & Research Policy' }]} />
      <div className="page-header" style={{ paddingTop: 0 }}>
        <h1>Sources &amp; research policy</h1>
        <p>
          Every published concept, relationship, timeline entry, and challenge question links to
          verifiable Tier A or Tier B references. No unattributed aggregators or AI-generated text
          are accepted as evidence.
        </p>
        <div className="row-wrap" style={{ marginTop: '1rem' }}>
          <span className="badge">{tierA} Tier A primary sources</span>
          <span className="badge">{tierB} Tier B authoritative reviews/docs</span>
          <span className="badge">{sources.length} total verified references</span>
        </div>
      </div>

      <section className="stack-4" style={{ marginBottom: 'var(--space-10)' }}>
        <h2>Source quality hierarchy</h2>
        <div className="two-col-grid">
          <div className="surface-card stack-2">
            <span className="mono-meta" style={{ color: 'var(--success)' }}>Tier A — Preferred</span>
            <p style={{ fontSize: '0.9rem' }}>
              Primary research papers, technical standards (IETF RFCs, NIST FIPS, W3C), official
              documentation, and original historical records.
            </p>
          </div>
          <div className="surface-card stack-2">
            <span className="mono-meta" style={{ color: 'var(--secondary)' }}>Tier B — Strong context</span>
            <p style={{ fontSize: '0.9rem' }}>
              Peer-reviewed reviews, university textbooks and courseware, encyclopedias such as the
              Stanford Encyclopedia of Philosophy, and institutional archives.
            </p>
          </div>
        </div>
      </section>

      <section className="stack-4">
        <h2>Complete reference registry ({sources.length})</h2>
        <CitationList sources={sources} />
      </section>
    </div>
  );
};

export const PrivacyPage: React.FC = () => (
  <div className="container" style={{ paddingBlock: 'var(--space-8)', maxWidth: '800px' }}>
    <SeoHead
      title="Privacy Notice"
      description="Knowverse privacy notice covering local-only storage and zero third-party tracking."
      canonicalPath="/privacy"
    />
    <Breadcrumbs items={[{ label: 'Privacy Notice' }]} />
    <article className="stack-4">
      <h1>Privacy notice</h1>
      <p>
        Knowverse MVP is designed for privacy by default. We do not require accounts, collect
        personal profiles, run third-party advertising trackers, or transmit your saved bookmarks to
        a server.
      </p>
      <h2>Local browser storage</h2>
      <p>
        Bookmarks, custom collections, recent concept history, recent searches, learning-path
        progress, and graph viewport preferences are stored strictly inside your browser&apos;s{' '}
        <code>localStorage</code> under the versioned key <code>knowverse_state_v1</code>. You may
        export or clear all stored data at any time on the{' '}
        <Link to="/collections" className="prose-link">Saved &amp; Collections</Link> page.
      </p>
      <h2>External links &amp; fonts</h2>
      <p>
        Source links open external publishers in a new tab with{' '}
        <code>rel=&quot;noopener noreferrer&quot;</code>. Their respective privacy policies apply
        when you visit them.
      </p>
    </article>
  </div>
);

export const TermsPage: React.FC = () => (
  <div className="container" style={{ paddingBlock: 'var(--space-8)', maxWidth: '800px' }}>
    <SeoHead
      title="Terms of Use"
      description="Terms of use and educational accuracy disclaimer for Knowverse."
      canonicalPath="/terms"
    />
    <Breadcrumbs items={[{ label: 'Terms of Use' }]} />
    <article className="stack-4">
      <h1>Terms of use</h1>
      <p>
        Knowverse is provided for educational exploration and conceptual reference. While every
        published concept and relationship cites authoritative Tier A or Tier B references and lists
        its review date, technical standards and scientific consensus evolve over time.
      </p>
      <h2>Not professional advice</h2>
      <p>
        Always consult primary specifications, original papers, or qualified professionals before
        relying on technical, medical, legal, or financial information for critical decisions.
      </p>
      <h2>Attribution</h2>
      <p>
        Original primary papers, standards, and institutional documentation linked from Knowverse
        remain the property of their respective authors and publishers.
      </p>
    </article>
  </div>
);
