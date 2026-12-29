import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC<{ hidden?: boolean }> = ({ hidden = false }) => {
  if (hidden) return null;

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="stack-3">
            <Link to="/" className="brand-link" style={{ width: 'fit-content' }}>
              <span>Knowverse</span>
            </Link>
            <p className="muted-text" style={{ maxWidth: '38ch', fontSize: '0.875rem' }}>
              Explore ideas. Discover connections. Understand the world. An editorial knowledge graph
              built with verified primary sources and zero fabricated citations.
            </p>
          </div>

          <div className="footer-col">
            <h2>Explore</h2>
            <ul className="footer-links">
              <li><Link to="/universe">Knowledge Universe</Link></li>
              <li><Link to="/domains">Domains</Link></li>
              <li><Link to="/paths">Learning Paths</Link></li>
              <li><Link to="/timeline/history-of-computing-and-ai">Timeline</Link></li>
              <li><Link to="/discover">Discover &amp; Challenges</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h2>Personal</h2>
            <ul className="footer-links">
              <li><Link to="/search">Search Index</Link></li>
              <li><Link to="/collections">Saved &amp; Collections</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h2>Editorial &amp; Legal</h2>
            <ul className="footer-links">
              <li><Link to="/about">About Knowverse</Link></li>
              <li><Link to="/sources">Sources &amp; Policy</Link></li>
              <li><Link to="/privacy">Privacy Notice</Link></li>
              <li><Link to="/terms">Terms of Use</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 Knowverse. Local-first MVP — bookmarks stay in your browser.</span>
          <span className="mono-meta">WCAG 2.2 AA target · Static-first</span>
        </div>
      </div>
    </footer>
  );
};
