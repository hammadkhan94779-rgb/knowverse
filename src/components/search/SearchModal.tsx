import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Clock, Search, Trash2, X } from 'lucide-react';
import { searchKnowledge, type SearchResultType } from '../../lib/search/searchEngine';
import { useUserState } from '../../app/UserStateContext';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

const TYPE_OPTIONS: { value: SearchResultType | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'concept', label: 'Concepts' },
  { value: 'domain', label: 'Domains' },
  { value: 'person', label: 'People' },
  { value: 'path', label: 'Paths' },
  { value: 'timeline', label: 'Timeline' },
];

export const SearchModal: React.FC<SearchModalProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const { state, addRecentSearch, clearRecentSearches } = useUserState();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<SearchResultType | 'all'>('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedQuery(query), 120);
    return () => window.clearTimeout(id);
  }, [query]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 20);
      setSelectedIndex(0);
    } else {
      setQuery('');
      setDebouncedQuery('');
      setTypeFilter('all');
    }
  }, [open]);

  const results = useMemo(
    () =>
      searchKnowledge({
        query: debouncedQuery,
        type: typeFilter,
        limit: 12,
      }),
    [debouncedQuery, typeFilter],
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [debouncedQuery, typeFilter]);

  const handleSelect = (href: string, term?: string) => {
    if (term && term.trim().length >= 2) {
      addRecentSearch(term);
    }
    onClose();
    navigate(href);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0,
      );
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      handleSelect(results[selectedIndex].href, query);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Search Knowverse"
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -6 }}
            transition={{ duration: 0.16 }}
            onKeyDown={handleKeyDown}
          >
            <div className="search-modal-header">
              <Search size={18} color="var(--muted)" aria-hidden="true" />
              <input
                ref={inputRef}
                id="global-search-input"
                type="search"
                className="search-modal-input"
                placeholder="Search Knowverse..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search concepts, domains, people, timelines, and paths"
              />
              <button
                type="button"
                className="btn-icon"
                onClick={onClose}
                aria-label="Close search"
                style={{ minWidth: 38, minHeight: 38 }}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div
              className="row-wrap"
              style={{ padding: '0.625rem 1rem', borderBottom: '1px solid var(--border)' }}
              role="group"
              aria-label="Filter search by type"
            >
              {TYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`pill-filter${typeFilter === opt.value ? ' is-active' : ''}`}
                  onClick={() => setTypeFilter(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {!query.trim() && state.recentSearches.length > 0 && (
              <div style={{ padding: '0.75rem 1rem 0.25rem' }}>
                <div className="row-between" style={{ marginBottom: '0.5rem' }}>
                  <span className="mono-meta">Recent searches</span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={clearRecentSearches}
                  >
                    <Trash2 size={13} aria-hidden="true" />
                    Clear
                  </button>
                </div>
                <div className="row-wrap">
                  {state.recentSearches.map((rs) => (
                    <button
                      key={rs}
                      type="button"
                      className="pill-filter"
                      onClick={() => setQuery(rs)}
                    >
                      <Clock size={12} aria-hidden="true" />
                      {rs}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="search-results-list" role="listbox" aria-label="Search results">
              {results.length === 0 ? (
                <div className="empty-state" style={{ borderStyle: 'solid', margin: '0.5rem' }}>
                  <p style={{ color: 'var(--text)' }}>No results for “{query}”</p>
                  <p className="muted-text" style={{ fontSize: '0.875rem' }}>
                    Try searching for AI, cryptography, HTTP, logic, Shannon, or Bayes.
                  </p>
                </div>
              ) : (
                results.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={idx === selectedIndex}
                    className={`search-result-item${idx === selectedIndex ? ' is-selected' : ''}`}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => handleSelect(item.href, query)}
                  >
                    <div className="row-between" style={{ width: '100%' }}>
                      <span style={{ fontWeight: 600, color: 'var(--text)', fontSize: '0.9375rem' }}>
                        {item.title}
                      </span>
                      <span className="badge" style={{ flexShrink: 0 }}>
                        {item.domainColor && (
                          <span
                            className="domain-dot"
                            style={{ backgroundColor: item.domainColor }}
                            aria-hidden="true"
                          />
                        )}
                        {item.type}
                      </span>
                    </div>
                    <span
                      className="muted-text"
                      style={{
                        fontSize: '0.8125rem',
                        display: '-webkit-box',
                        WebkitLineClamp: 1,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {item.summary}
                    </span>
                  </button>
                ))
              )}
            </div>

            <div
              className="row-between"
              style={{
                padding: '0.625rem 1rem',
                borderTop: '1px solid var(--border)',
                background: 'var(--surface)',
                fontSize: '0.78rem',
                color: 'var(--muted)',
              }}
            >
              <span>↑↓ navigate · Enter open · Esc close</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  const target = query.trim()
                    ? `/search?q=${encodeURIComponent(query.trim())}`
                    : '/search';
                  handleSelect(target, query);
                }}
              >
                Full search
                <ArrowRight size={13} aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
