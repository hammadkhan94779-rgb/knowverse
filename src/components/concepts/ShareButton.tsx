import React from 'react';
import { Check, Share2 } from 'lucide-react';
import { buildCanonicalUrl, shareContent } from '../../lib/sharing/share';
import { useToast } from '../ui/ToastProvider';

interface ShareButtonProps {
  title: string;
  description: string;
  canonicalPath: string;
  compact?: boolean;
}

export const ShareButton: React.FC<ShareButtonProps> = ({
  title,
  description,
  canonicalPath,
  compact = false,
}) => {
  const { showToast } = useToast();
  const [copied, setCopied] = React.useState(false);

  const handleShare = async () => {
    const url = buildCanonicalUrl(canonicalPath);
    const outcome = await shareContent({ title, text: description, url });
    if (outcome === 'copied') {
      setCopied(true);
      showToast('Canonical link copied to clipboard', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    } else if (outcome === 'shared') {
      showToast('Shared successfully', 'success');
    } else if (outcome === 'failed') {
      showToast('Could not copy link automatically', 'error');
    }
  };

  return (
    <button
      type="button"
      className={compact ? 'btn-icon' : 'btn btn-secondary'}
      onClick={handleShare}
      aria-label={`Share link to ${title}`}
    >
      {copied ? <Check size={17} color="var(--success)" aria-hidden="true" /> : <Share2 size={17} aria-hidden="true" />}
      {!compact && <span>{copied ? 'Link copied' : 'Share'}</span>}
    </button>
  );
};
