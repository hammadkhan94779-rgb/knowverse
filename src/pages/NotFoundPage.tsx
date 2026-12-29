import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { SeoHead } from '../components/layout/SeoHead';

export const NotFoundPage: React.FC = () => (
  <div className="container" style={{ paddingBlock: 'var(--space-20)', maxWidth: '620px', textAlign: 'center' }}>
    <SeoHead
      title="Page Not Found"
      description="The requested Knowverse page could not be found."
      canonicalPath="/404"
      noindex
    />
    <div className="stack-4" style={{ alignItems: 'center' }}>
      <span className="mono-meta" style={{ color: 'var(--secondary)' }}>
        HTTP 404
      </span>
      <h1>Concept or page not found</h1>
      <p className="muted-text">
        The link may have moved, or this concept has not been published yet. Return to the Knowledge
        Universe or browse our active domains.
      </p>
      <div className="row-wrap" style={{ justifyContent: 'center', marginTop: '0.5rem' }}>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={16} aria-hidden="true" />
          Back home
        </Link>
        <Link to="/universe" className="btn btn-secondary">
          <Compass size={16} aria-hidden="true" />
          Explore Universe
        </Link>
      </div>
    </div>
  </div>
);
