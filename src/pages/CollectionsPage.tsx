import React, { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Clock,
  CloudOff,
  Download,
  Edit3,
  FolderPlus,
  NotebookPen,
  Printer,
  Share2,
  Trash2,
  Upload,
} from 'lucide-react';
import { getConceptById, getConceptBySlug, getDomainById } from '../lib/content/repository';
import { localOnlySyncAdapter } from '../lib/storage/syncAdapter';
import { buildCanonicalUrl, copyTextToClipboard } from '../lib/sharing/share';
import { useUserState } from '../app/UserStateContext';
import { useToast } from '../components/ui/ToastProvider';
import { SeoHead } from '../components/layout/SeoHead';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { DomainBadge } from '../components/ui/DomainBadge';

export const CollectionsPage: React.FC = () => {
  const [params] = useSearchParams();
  const sharedSlugs = (params.get('list') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const sharedConcepts = sharedSlugs
    .map((slug) => getConceptBySlug(slug))
    .filter((c) => c !== undefined);

  const {
    state,
    storageAvailable,
    toggleBookmark,
    createCollection,
    renameCollection,
    deleteCollection,
    toggleConceptInCollection,
    exportJson,
    importJson,
    clearAllSavedData,
  } = useUserState();
  const { showToast } = useToast();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [newColName, setNewColName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const bookmarkedConcepts = state.bookmarks
    .map((id) => getConceptById(id))
    .filter((c) => c !== undefined);

  const notedEntries = Object.entries(state.notes)
    .map(([conceptId, text]) => ({ concept: getConceptById(conceptId), text }))
    .filter((entry): entry is { concept: NonNullable<ReturnType<typeof getConceptById>>; text: string } =>
      Boolean(entry.concept),
    );

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    const created = createCollection(newColName);
    if (!created) return;
    setNewColName('');
    showToast(`Created collection “${created.name}”`, 'success');
  };

  const handleExport = () => {
    const json = exportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `knowverse-collections-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Exported saved items as JSON', 'success');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const res = importJson(String(reader.result ?? ''));
        showToast(
          `Merged backup (+${res.bookmarksAdded} bookmarks, +${res.collectionsAdded} collections, +${res.notesAdded} notes)`,
          'success',
        );
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Invalid JSON backup file', 'error');
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  const handleShareCollection = async (name: string, conceptIds: string[]) => {
    const slugs = conceptIds
      .map((id) => getConceptById(id)?.slug)
      .filter((s): s is string => Boolean(s));
    if (slugs.length === 0) {
      showToast('Add at least one concept before sharing', 'info');
      return;
    }
    const url = buildCanonicalUrl(`/collections?list=${slugs.join(',')}`);
    const ok = await copyTextToClipboard(url);
    showToast(ok ? `Shareable link copied for “${name}”` : 'Could not copy link', ok ? 'success' : 'error');
  };

  return (
    <div className="container" style={{ paddingBlock: 'var(--space-8)' }}>
      <SeoHead
        title="Saved & Collections"
        description="Your local browser bookmarks, custom collections, personal notes, JSON backup/import, and shareable reading lists."
        canonicalPath="/collections"
        noindex
      />
      <Breadcrumbs items={[{ label: 'Saved & Collections' }]} />

      <div className="page-header" style={{ paddingTop: 0 }}>
        <div className="row-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1>Saved &amp; collections</h1>
            <p>
              Bookmarks, collections, personal notes, and reading history stay strictly in your
              browser local storage—export or import JSON backups anytime.
            </p>
          </div>
          <div className="row-wrap no-print">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              aria-label="Import collections JSON backup"
              onChange={handleImportFile}
            />
            <button
              type="button"
              id="import-collections-btn"
              className="btn btn-secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={16} aria-hidden="true" />
              Import JSON
            </button>
            <button
              type="button"
              id="export-collections-btn"
              className="btn btn-secondary"
              onClick={handleExport}
            >
              <Download size={16} aria-hidden="true" />
              Export JSON
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => window.print()}
              aria-label="Print reading list"
            >
              <Printer size={16} aria-hidden="true" />
              Print
            </button>
            {(state.bookmarks.length > 0 || state.collections.length > 0 || state.recentConcepts.length > 0) && (
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  clearAllSavedData();
                  showToast('Cleared local Knowverse data', 'info');
                }}
              >
                <Trash2 size={16} aria-hidden="true" />
                Clear all
              </button>
            )}
          </div>
        </div>
        {!storageAvailable && (
          <p style={{ color: 'var(--warning)', marginTop: '0.75rem', fontSize: '0.875rem' }}>
            Browser storage appears unavailable or full. Changes remain active for this session only.
          </p>
        )}
      </div>

      {/* Shared Reading List Banner (?list=slug1,slug2) */}
      {sharedConcepts.length > 0 && (
        <section className="callout-beginner stack-3" style={{ marginBottom: '2rem', borderLeftColor: 'var(--success)' }}>
          <div className="row-between" style={{ flexWrap: 'wrap' }}>
            <h2>Shared reading list ({sharedConcepts.length} concepts)</h2>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                const col = createCollection(
                  `Shared List (${sharedConcepts.length})`,
                  sharedConcepts.map((c) => c.id),
                );
                if (col) showToast(`Saved shared list as “${col.name}”`, 'success');
              }}
            >
              <FolderPlus size={15} aria-hidden="true" />
              Save to my collections
            </button>
          </div>
          <div className="row-wrap">
            {sharedConcepts.map((c) => (
              <Link key={c.id} to={`/concepts/${c.slug}`} className="pill-filter">
                {c.title}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Bookmarks */}
      <section className="stack-4" aria-labelledby="bookmarks-heading">
        <h2 id="bookmarks-heading">Bookmarked concepts ({bookmarkedConcepts.length})</h2>
        {bookmarkedConcepts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Bookmark size={20} aria-hidden="true" /></div>
            <h3>No bookmarked concepts yet</h3>
            <p className="muted-text">Open any concept or graph preview and tap Bookmark to save it here.</p>
            <Link to="/universe" className="btn btn-primary">Explore Universe</Link>
          </div>
        ) : (
          <div className="three-col-grid">
            {bookmarkedConcepts.map((c) => {
              const dom = getDomainById(c.domainId);
              return (
                <article key={c.id} className="surface-card stack-3">
                  <div className="row-between">
                    {dom && <DomainBadge domain={dom} showIcon={false} />}
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm no-print"
                      onClick={() => { toggleBookmark(c.id); showToast(`Removed “${c.title}”`, 'info'); }}
                      aria-label={`Remove bookmark for ${c.title}`}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <h3>{c.title}</h3>
                  <p style={{ fontSize: '0.875rem', flex: 1 }}>{c.summary}</p>
                  <Link
                    to={`/concepts/${c.slug}`}
                    style={{ color: 'var(--secondary)', fontSize: '0.875rem', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 5 }}
                  >
                    Read concept <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Custom Collections */}
      <section className="concept-article-section stack-4" aria-labelledby="collections-heading">
        <h2 id="collections-heading">Collections ({state.collections.length})</h2>

        <form onSubmit={handleCreateCollection} className="row-wrap no-print" style={{ maxWidth: 460, flexWrap: 'nowrap' }}>
          <input
            id="new-collection-input"
            type="text"
            className="input"
            placeholder="New collection title..."
            value={newColName}
            onChange={(e) => setNewColName(e.target.value)}
            aria-label="New collection title"
          />
          <button type="submit" id="create-collection-btn" className="btn btn-primary" disabled={!newColName.trim()}>
            <FolderPlus size={16} aria-hidden="true" />
            Create
          </button>
        </form>

        {state.collections.length === 0 ? (
          <p className="muted-text" style={{ fontSize: '0.9rem' }}>
            Create collections to group concepts around a study topic or save an exploration trail from the Universe.
          </p>
        ) : (
          <div className="two-col-grid">
            {state.collections.map((col) => {
              const items = col.conceptIds.map((id) => getConceptById(id)).filter((c) => c !== undefined);
              const isEditing = editingId === col.id;
              return (
                <article key={col.id} className="surface-card stack-3">
                  <div className="row-between" style={{ gap: '0.5rem' }}>
                    {isEditing ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          renameCollection(col.id, editName);
                          setEditingId(null);
                          showToast('Collection renamed', 'success');
                        }}
                        className="row-wrap"
                        style={{ flex: 1, flexWrap: 'nowrap' }}
                      >
                        <input
                          type="text"
                          className="input"
                          style={{ minHeight: 38 }}
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          aria-label="Rename collection"
                        />
                        <button type="submit" className="btn btn-primary btn-sm">Save</button>
                      </form>
                    ) : (
                      <div>
                        <h3>{col.name}</h3>
                        <span className="mono-meta">{items.length} {items.length === 1 ? 'concept' : 'concepts'}</span>
                      </div>
                    )}

                    {!isEditing && (
                      <div className="row-wrap no-print" style={{ gap: '0.25rem' }}>
                        <button
                          type="button"
                          className="btn-icon"
                          style={{ minWidth: 36, minHeight: 36 }}
                          aria-label={`Share link to ${col.name}`}
                          title="Copy shareable reading list link"
                          onClick={() => handleShareCollection(col.name, col.conceptIds)}
                        >
                          <Share2 size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="btn-icon"
                          style={{ minWidth: 36, minHeight: 36 }}
                          aria-label={`Rename ${col.name}`}
                          onClick={() => { setEditingId(col.id); setEditName(col.name); }}
                        >
                          <Edit3 size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="btn-icon"
                          style={{ minWidth: 36, minHeight: 36 }}
                          aria-label={`Delete ${col.name}`}
                          onClick={() => { deleteCollection(col.id); showToast(`Deleted “${col.name}”`, 'info'); }}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>

                  {items.length === 0 ? (
                    <p className="muted-text" style={{ fontSize: '0.85rem' }}>
                      No concepts added yet. Use “Add to collection” on any concept page.
                    </p>
                  ) : (
                    <ul style={{ listStyle: 'none', margin: 0, padding: 0 }} className="stack-2">
                      {items.map((c) => (
                        <li key={c.id} className="row-between">
                          <Link to={`/concepts/${c.slug}`} className="prose-link" style={{ fontSize: '0.9rem' }}>
                            {c.title}
                          </Link>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm no-print"
                            onClick={() => toggleConceptInCollection(col.id, c.id)}
                            aria-label={`Remove ${c.title} from ${col.name}`}
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Personal Notes */}
      {notedEntries.length > 0 && (
        <section className="concept-article-section stack-4" aria-labelledby="notes-heading">
          <h2 id="notes-heading">
            <NotebookPen size={18} aria-hidden="true" style={{ marginRight: 8, verticalAlign: 'text-bottom' }} />
            Personal notes ({notedEntries.length})
          </h2>
          <div className="two-col-grid">
            {notedEntries.map(({ concept, text }) => (
              <Link key={concept.id} to={`/concepts/${concept.slug}`} className="surface-card stack-2">
                <h3>{concept.title}</h3>
                <p style={{ fontSize: '0.875rem', whiteSpace: 'pre-wrap' }}>{text}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      <section className="concept-article-section stack-4" aria-labelledby="recent-heading">
        <h2 id="recent-heading">
          <Clock size={18} aria-hidden="true" style={{ marginRight: 8, verticalAlign: 'text-bottom' }} />
          Recently viewed
        </h2>
        {state.recentConcepts.length === 0 ? (
          <p className="muted-text" style={{ fontSize: '0.9rem' }}>
            Concepts you read will appear here so you can easily resume exploration.
          </p>
        ) : (
          <div className="row-wrap">
            {state.recentConcepts.map((rc) => {
              const dom = getDomainById(rc.domainId);
              return (
                <Link key={rc.slug} to={`/concepts/${rc.slug}`} className="pill-filter">
                  <span className="domain-dot" style={{ backgroundColor: dom?.color ?? '#9185F7' }} aria-hidden="true" />
                  {rc.title}
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Cloud Sync Readiness Status (P2 Transparent Architecture) */}
      <section className="concept-article-section no-print">
        <div className="surface-card row-between" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
          <div className="row-wrap" style={{ gap: '0.75rem' }}>
            <CloudOff size={18} color="var(--muted)" aria-hidden="true" />
            <div>
              <strong style={{ fontSize: '0.9rem', color: 'var(--text)' }}>Sync status: {localOnlySyncAdapter.label}</strong>
              <p className="muted-text" style={{ fontSize: '0.82rem' }}>
                Cloud sync adapter interface is ready for future optional accounts; no data leaves your device in this release.
              </p>
            </div>
          </div>
          <span className="badge">v1 local</span>
        </div>
      </section>
    </div>
  );
};
