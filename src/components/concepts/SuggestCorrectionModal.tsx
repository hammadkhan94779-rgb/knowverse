import React, { useState } from 'react';
import { Copy, Flag, X } from 'lucide-react';
import { copyTextToClipboard } from '../../lib/sharing/share';
import { useToast } from '../ui/ToastProvider';

interface SuggestCorrectionModalProps {
  conceptTitle: string;
  conceptSlug: string;
}

export const SuggestCorrectionModal: React.FC<SuggestCorrectionModalProps> = ({
  conceptTitle,
  conceptSlug,
}) => {
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [issueType, setIssueType] = useState<'fact' | 'source' | 'relationship' | 'clarity'>('fact');
  const [details, setDetails] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');

  const draftText = `## Knowverse Editorial Submission (draft -> review)\n- **Concept**: ${conceptTitle} (\`/concepts/${conceptSlug}\`)\n- **Type**: ${issueType}\n- **Proposed Source**: ${sourceUrl || 'N/A'}\n- **Details**:\n${details || '(describe correction)'}\n`;

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(draftText);
    showToast(ok ? 'Correction draft copied for review' : 'Could not copy automatically', ok ? 'success' : 'error');
  };

  return (
    <>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(true)}>
        <Flag size={14} aria-hidden="true" />
        Suggest correction
      </button>

      {open && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="modal-panel modal-panel--sm" role="dialog" aria-modal="true" aria-label="Suggest a correction" style={{ padding: '1.25rem' }}>
            <div className="stack-4">
              <div className="row-between">
                <h3>Editorial Correction Draft</h3>
                <button type="button" className="btn-icon" style={{ minWidth: 36, minHeight: 36 }} onClick={() => setOpen(false)} aria-label="Close">
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
              <p className="muted-text" style={{ fontSize: '0.85rem' }}>
                All edits follow Knowverse&apos;s <code>draft → review → published</code> gate. Copy
                this structured submission to attach in an issue or review queue with a Tier A/B source.
              </p>
              <label className="stack-2" style={{ fontSize: '0.85rem' }}>
                <span className="mono-meta">Issue type</span>
                <select className="input" value={issueType} onChange={(e) => setIssueType(e.target.value as 'fact' | 'source' | 'relationship' | 'clarity')}>
                  <option value="fact">Factual correction</option>
                  <option value="source">Broken or updated source</option>
                  <option value="relationship">Missing / incorrect relationship</option>
                  <option value="clarity">Clarity improvement</option>
                </select>
              </label>
              <label className="stack-2" style={{ fontSize: '0.85rem' }}>
                <span className="mono-meta">Supporting Tier A/B Source URL</span>
                <input type="url" className="input" placeholder="https://..." value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} />
              </label>
              <label className="stack-2" style={{ fontSize: '0.85rem' }}>
                <span className="mono-meta">Correction details</span>
                <textarea rows={3} className="input" placeholder="Explain the proposed update..." value={details} onChange={(e) => setDetails(e.target.value)} />
              </label>
              <button type="button" className="btn btn-primary" onClick={handleCopy}>
                <Copy size={15} aria-hidden="true" />
                Copy review draft
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
