import React from 'react';
import { NavLink } from 'react-router-dom';
import { Bookmark, Compass, Home, Share2 } from 'lucide-react';

// Primary mobile destinations per PRD Section 4: Home, Universe, Discover, Saved
export const BottomNav: React.FC = () => (
  <nav className="bottom-nav" aria-label="Mobile navigation">
    <NavLink
      to="/"
      end
      className={({ isActive }) => `bottom-nav-item${isActive ? ' is-active' : ''}`}
    >
      <Home size={20} aria-hidden="true" />
      <span>Home</span>
    </NavLink>
    <NavLink
      to="/universe"
      className={({ isActive }) => `bottom-nav-item${isActive ? ' is-active' : ''}`}
    >
      <Share2 size={20} aria-hidden="true" />
      <span>Universe</span>
    </NavLink>
    <NavLink
      to="/discover"
      className={({ isActive }) => `bottom-nav-item${isActive ? ' is-active' : ''}`}
    >
      <Compass size={20} aria-hidden="true" />
      <span>Discover</span>
    </NavLink>
    <NavLink
      to="/collections"
      className={({ isActive }) => `bottom-nav-item${isActive ? ' is-active' : ''}`}
    >
      <Bookmark size={20} aria-hidden="true" />
      <span>Saved</span>
    </NavLink>
  </nav>
);
