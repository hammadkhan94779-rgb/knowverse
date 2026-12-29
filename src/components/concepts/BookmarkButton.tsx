import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Bookmark, BookmarkCheck, FolderPlus } from 'lucide-react';
import { useUserState } from '../../app/UserStateContext';
import { useToast } from '../ui/ToastProvider';

interface BookmarkButtonProps {
  conceptId: string;
  conceptTitle: string;
  compact?: boolean;
}

export const BookmarkButton: React.FC<BookmarkButtonProps> = ({
  conceptId,
  conceptTitle,
  compact = false,
}) => {
  const { isBookmarked, toggleBookmark } = useUserState();
  const { showToast } = useToast();
  const saved = isBookmarked(conceptId);

  const handleClick = () => {
    const added = toggleBookmark(conceptId);
    showToast(
      added ? `Saved “${conceptTitle}”` : `Removed “${conceptTitle}” from saved`,
      added ? 'success' : 'info',
    );
  };

  return (
    <motion.button
      type="button"
      className={compact ? `btn-icon${saved ? ' is-active' : ''}` : `btn ${saved ? 'btn-primary' : 'btn-secondary'}`}
      onClick={handleClick}
      whileTap={{ scale: 0.94 }}
      transition={{ duration: 0.15 }}
      aria-pressed={saved}
      aria-label={saved ? `Remove bookmark for ${conceptTitle}` : `Bookmark ${conceptTitle}`}
    >
      {saved ? <BookmarkCheck size={17} aria-hidden="true" /> : <Bookmark size={17} aria-hidden="true" />}
      {!compact && <span>{saved ? 'Saved' : 'Bookmark'}</span>}
    </motion.button>
  );
};

export const CollectionPickerModal: React.FC<{
  conceptId: string;
  conceptTitle: string;
}> = ({ conceptId, conceptTitle }) => {
  const { state, createCollection, toggleConceptInCollection } = useUserState();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [newName, setNewName] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const col = createCollection(newName);
    if (!col) return;
    toggleConceptInCollection(col.id, conceptId);
    setNewName('');
    showToast(`Added to collection “${col.name}”`, 'success');
  };

  return (
    <>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => setOpen(true)}
        aria-label={`Add ${conceptTitle} to a collection`}
      >
        <FolderPlus size={17} aria-hidden="true" />
        <span>Add to collection</span>
      </button>

      {open && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div
            className="modal-panel modal-panel--sm"
            role="dialog"
            aria-modal="true"
            aria-label="Add to collection"
            style={{ padding: '1.25rem' }}
          >
            <div className="stack-4">
              <div className="row-between">
                <h3>Save to Collection</h3>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setOpen(false)}
                >
                  Done
                </button>
              </div>
              <p className="muted-text" style={{ fontSize: '0.875rem' }}>
                Organize “{conceptTitle}” locally in your browser.
              </p>

              <div className="stack-2">
                {state.collections.length === 0 ? (
                  <p className="muted-text" style={{ fontSize: '0.875rem' }}>
                    No collections yet. Create your first one below.
                  </p>
                ) : (
                  state.collections.map((col) => {
                    const included = col.conceptIds.includes(conceptId);
                    return (
                      <button
                        key={col.id}
                        type="button"
                        className={`filter-chip-btn${included ? ' is-active' : ''}`}
                        onClick={() => {
                          const added = toggleConceptInCollection(col.id, conceptId);
                          showToast(
                            added ? `Added to “${col.name}”` : `Removed from “${col.name}”`,
                            'info',
                          );
                        }}
                      >
                        <span>{col.name}</span>
                        <span className="mono-meta">{included ? 'Added' : `${col.conceptIds.length}`}</span>
                      </button>
                    );
                  })
                )}
              </div>

              <form onSubmit={handleCreate} className="row-wrap" style={{ flexWrap: 'nowrap' }}>
                <input
                  type="text"
                  className="input"
                  placeholder="New collection name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  aria-label="New collection name"
                />
                <button type="submit" className="btn btn-primary" disabled={!newName.trim()}>
                  Create
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
