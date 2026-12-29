import React, { useState } from 'react';
import { Link } from 'react-router-dom';

interface GlossaryTerm {
  term: string;
  definition: string;
  slug?: string;
}

const GLOSSARY: GlossaryTerm[] = [
  { term: 'entropy', definition: 'Expected information content (average surprise) measured in bits for a probability distribution.', slug: 'information-theory' },
  { term: 'gradient', definition: 'Vector of partial derivatives pointing in the direction of steepest increase of a function.', slug: 'calculus' },
  { term: 'stateless', definition: 'Each request carries the context needed to process it independently, without requiring the server to store session state.', slug: 'http-and-the-web' },
  { term: 'forward secrecy', definition: 'Property ensuring past encrypted sessions remain unreadable even if a server’s long-term private key is later compromised.', slug: 'transport-layer-security' },
  { term: 'overfitting', definition: 'When a model memorizes training noise rather than learning patterns that generalize to unseen data.', slug: 'machine-learning' },
  { term: 'base rates', definition: 'The prior prevalence of a category or condition before observing new evidence.', slug: 'bayes-theorem' },
  { term: 'subduction', definition: 'Geological process where one tectonic plate sinks beneath another into the mantle.', slug: 'plate-tectonics' },
  { term: 'elasticity', definition: 'How sharply quantity demanded or supplied changes in response to a change in price.', slug: 'supply-and-demand' },
  { term: 'Nash equilibrium', definition: 'A strategy profile in which no player can improve their payoff by unilaterally switching strategy.', slug: 'game-theory' },
  { term: 'chunking', definition: 'Grouping discrete pieces of information into larger meaningful units to extend immediate recall.', slug: 'working-memory-limits' },
  { term: 'undecidable', definition: 'A yes-or-no problem for which no general algorithm can always halt with the correct answer.', slug: 'turing-machine' },
];

export const GlossaryStrip: React.FC<{ text: string }> = ({ text }) => {
  const [active, setActive] = useState<GlossaryTerm | null>(null);
  const lower = text.toLowerCase();
  const matched = GLOSSARY.filter((g) => lower.includes(g.term.toLowerCase()));

  if (matched.length === 0) return null;

  return (
    <div style={{ marginTop: '1.25rem' }} className="stack-2">
      <div className="row-wrap" role="group" aria-label="Key terms in this article">
        <span className="mono-meta" style={{ fontSize: '0.68rem' }}>Key terms:</span>
        {matched.map((item) => (
          <button
            key={item.term}
            type="button"
            className={`pill-filter${active?.term === item.term ? ' is-active' : ''}`}
            style={{ minHeight: 30, fontSize: '0.78rem', padding: '0.2rem 0.65rem' }}
            onClick={() => setActive((prev) => (prev?.term === item.term ? null : item))}
            aria-expanded={active?.term === item.term}
          >
            {item.term}
          </button>
        ))}
      </div>
      {active && (
        <div
          className="surface-card stack-2"
          style={{ padding: '0.875rem 1rem', borderLeft: '3px solid var(--secondary)' }}
          role="region"
          aria-label={`Definition of ${active.term}`}
        >
          <div className="row-between">
            <strong style={{ fontSize: '0.9rem', color: 'var(--text)' }}>{active.term}</strong>
            {active.slug && (
              <Link to={`/concepts/${active.slug}`} className="prose-link" style={{ fontSize: '0.8rem' }}>
                Open concept →
              </Link>
            )}
          </div>
          <p style={{ fontSize: '0.875rem', lineHeight: 1.55 }}>{active.definition}</p>
        </div>
      )}
    </div>
  );
};
