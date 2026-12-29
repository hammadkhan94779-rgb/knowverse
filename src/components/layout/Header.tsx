import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Bookmark, Search } from 'lucide-react';
import { useUserState } from '../../app/UserStateContext';

interface HeaderProps {
  onOpenSearch: () => void;
}

const navItems = [
  { to: '/universe', label: 'Universe' },
  { to: '/domains', label: 'Domains' },
  { to: '/paths', label: 'Learning Paths' },
  { to: '/timeline/history-of-computing-and-ai', label: 'Timeline' },
  { to: '/discover', label: 'Discover' },
];

export const Header: React.FC<HeaderProps> = ({ onOpenSearch }) => {
  const { state } = useUserState();
  const savedCount = state.bookmarks.length;

  return (
    <header className="site-header">
      <div className="container site-header-inner">
        <Link to="/" className="brand-link" aria-label="Knowverse Home">
          <svg
            className="brand-mark"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
          >
            <rect width="32" height="32" rx="8" fill="#121622" stroke="#272E40" />
            <path
              d="M9 11L16 16M23 10L16 16M16 16L10 22M16 16L22.5 22M9 11L23 10"
              stroke="#9185F7"
              strokeOpacity="0.72"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="16" cy="16" r="3.4" fill="#9185F7" />
            <circle cx="9" cy="11" r="2.1" fill="#65A9E8" />
            <circle cx="23" cy="10" r="1.9" fill="#58BDAE" />
            <circle cx="10" cy="22" r="1.9" fill="#DB8B86" />
            <circle cx="22.5" cy="22" r="2.1" fill="#B2A9FF" />
          </svg>
          <span>Knowverse</span>
        </Link>

        <nav className="desktop-nav" aria-label="Primary navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            id="header-search-trigger"
            className="search-trigger"
            onClick={onOpenSearch}
            aria-label="Search Knowverse (Ctrl+K or /)"
          >
            <Search size={17} aria-hidden="true" />
            <span className="search-trigger-label">Search</span>
            <kbd className="search-trigger-kbd">⌘K</kbd>
          </button>

          <NavLink
            to="/collections"
            className={({ isActive }) =>
              `nav-link header-saved-link${isActive ? ' is-active' : ''}`
            }
            aria-label={`Saved concepts and collections${savedCount > 0 ? ` (${savedCount})` : ''}`}
          >
            <Bookmark size={16} aria-hidden="true" style={{ marginRight: 6 }} />
            <span>Saved{savedCount > 0 ? ` (${savedCount})` : ''}</span>
          </NavLink>
        </div>
      </div>
    </header>
  );
};
