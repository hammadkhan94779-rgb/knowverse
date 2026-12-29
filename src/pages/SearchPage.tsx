import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search, Trash2 } from 'lucide-react';
import { getDomainConceptCount, getPublishedDomains } from '../lib/content/repository';
import { searchKnowledge, type SearchResultType } from '../lib/search/searchEngine';
import { useUserState } from '../app/UserStateContext';
import { SeoHead } from '../components/layout/SeoHead';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';

const TYPES: { value: SearchResultType | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'concept', label: 'Concepts' },
  { value: 'domain', label: 'Domains' },
  { value: 'person', label: 'People' },
  { value: 'path', label: 'Paths' },
  { value: 'timeline', label: 'Timeline' },
];

export const SearchPage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const initialQuery = params.get('q') ?? '';
  const [query, setQuery] = useState(initialQuery);
  const [typeFilter, setTypeFilter] = useState<SearchResultType | 'all'>('all');
  const [domainFilter, setDomainFilter] = useState<string>('all');
  const { state, addRecentSearch, clearRecentSearches } = useUserState();

  const activeDomains = useMemo(
    () => getPublishedDomains().filter((d) => getDomainConceptCount(d.id) > 0),
    [],
  );

  const results = useMemo(
    () =>
      searchKnowledge({
        query,
        type: typeFilter,
        domainId: domainFilter,
        limit: 60,
      }),
    [query, typeFilter, domainFilter],
  );

  const handleQueryChange = (val: string) => {
    setQuery(val);
    if (val.trim()) setParams({ q: val }, { replace: true });
    else setParams({}, { replace: true });
  };

  return (
    <div className="container" style={{ paddingBlock: 'var(--space-8)' }}>
      <SeoHead
        title={query ? `Search: ${query}` : 'Search Knowverse'}
        description="Search published concepts, domains, people, timelines, and learning paths in Knowverse."
        canonicalPath="/search"
        noindex
      />
      <Breadcrumbs items={[{ label: 'Search' }]} />

      <div className="page-header" style={{ paddingTop: 0 }}>
        <h1>Search Knowverse</h1>
        <p>Find reviewed concepts, domains, historical figures, timeline milestones, and paths.</p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            addRecentSearch(query);
          }}
          style={{ marginTop: '1.25rem', maxWidth: '640px', position: 'relative' }}
        >
          <Search
            size={18}
            color="var(--muted)"
            aria-hidden="true"
            style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
          />
          <input
            id="search-page-input"
            type="search"
            className="input"
            style={{ paddingLeft: 42, fontSize: '1rem', minHeight: 48 }}
            placeholder="Try: Transformer, Shannon, cryptography, Bayes..."
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            aria-label="Search Knowverse"
          />
        </form>
      </div>

      <div className="stack-4" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="row-wrap" role="group" aria-label="Filter by content type">
          {TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              className={`pill-filter${typeFilter === t.value ? ' is-active' : ''}`}
              onClick={() => setTypeFilter(t.value)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
          <div className="row-wrap">
            <label htmlFor="search-domain-select" className="muted-text" style={{ fontSize: '0.875rem' }}>
              Domain:
            </label>
            <select
              id="search-domain-select"
              className="input"
              style={{ width: 'auto', minWidth: 160, minHeight: 40 }}
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
            >
              <option value="all">All domains</option>
              {activeDomains.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <span className="mono-meta">{results.length} results</span>
        </div>

        {!query.trim() && state.recentSearches.length > 0 && (
          <div className="row-wrap">
            <span className="mono-meta">Recent:</span>
            {state.recentSearches.map((rs) => (
              <button
                key={rs}
                type="button"
                className="pill-filter"
                onClick={() => handleQueryChange(rs)}
              >
                {rs}
              </button>
            ))}
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearRecentSearches}>
              <Trash2 size={13} aria-hidden="true" />
              Clear history
            </button>
          </div>
        )}
      </div>

      {results.length === 0 ? (
        <div className="empty-state">
          <h2>No matches found</h2>
          <p className="muted-text">
            No published entries matched “{query}” with the selected filters.
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              handleQueryChange('');
              setTypeFilter('all');
              setDomainFilter('all');
            }}
          >
            Clear search &amp; filters
          </button>
        </div>
      ) : (
        <div className="two-col-grid">
          {results.map((item) => (
            <Link
              key={item.id}
              to={item.href}
              className="surface-card stack-2"
              onClick={() => query.trim() && addRecentSearch(query)}
            >
              <div className="row-between">
                <span className="badge">
                  {item.domainColor && (
                    <span
                      className="domain-dot"
                      style={{ backgroundColor: item.domainColor }}
                      aria-hidden="true"
                    />
                  )}
                  {item.type}
                  {item.domainName ? ` · ${item.domainName}` : ''}
                </span>
                <ArrowRight size={14} color="var(--muted)" aria-hidden="true" />
              </div>
              <h2 style={{ fontSize: '1.15rem' }}>{item.title}</h2>
              <p style={{ fontSize: '0.875rem' }}>{item.summary}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
