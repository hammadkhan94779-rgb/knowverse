import React, { useState } from 'react';
import { Check, NotebookPen } from 'lucide-react';
import { useUserState } from '../../app/UserStateContext';
import { useToast } from '../ui/ToastProvider';

export const ConceptNotes: React.FC<{ conceptId: string; conceptTitle: string }> = ({
  conceptId,
  conceptTitle,
}) => {
  const { getNote, saveNote } = useUserState();
  const { showToast } = useToast();
  const saved = getNote(conceptId);
  const [draft, setDraft] = useState(saved);
  const [syncedSaved, setSyncedSaved] = useState(saved);

  // Sync when navigating between concepts without setState inside useEffect
  if (saved !== syncedSaved) {
    setSyncedSaved(saved);
    setDraft(saved);
  }

  const handleSave = () => {
    saveNote(conceptId, draft);
    showToast(draft.trim() ? 'Note saved locally' : 'Note cleared', 'success');
  };

  return (
    <section className="concept-article-section stack-3" aria-labelledby="heading-notes">
      <div className="row-between">
        <h2 id="heading-notes" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <NotebookPen size={20} color="var(--secondary)" aria-hidden="true" />
          Personal notes
        </h2>
        <span className="mono-meta">Saved locally in browser</span>
      </div>
      <textarea
        id={`note-input-${conceptId}`}
        className="input"
        rows={4}
        style={{ resize: 'vertical', lineHeight: 1.6 }}
        placeholder={`Write your own summary, questions, or connections for ${conceptTitle}...`}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        aria-label={`Personal notes for ${conceptTitle}`}
      />
      <div className="row-wrap">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleSave}
          disabled={draft === saved}
        >
          <Check size={15} aria-hidden="true" />
          Save note
        </button>
        {saved && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setDraft('');
              saveNote(conceptId, '');
              showToast('Note cleared', 'info');
            }}
          >
            Clear note
          </button>
        )}
      </div>
    </section>
  );
};
