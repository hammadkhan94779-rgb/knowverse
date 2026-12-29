import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Compass, HelpCircle, RefreshCw, RotateCcw, XCircle } from 'lucide-react';
import {
  getChallenges,
  getConceptById,
  getDomainConceptCount,
  getPublishedDomains,
  pickRandomDiscovery,
  type DiscoveryPick,
} from '../lib/content/repository';
import type { DifficultyLevel } from '../types/knowledge';
import { useUserState } from '../app/UserStateContext';
import { SeoHead } from '../components/layout/SeoHead';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';

export const DiscoverPage: React.FC = () => {
  const { state, recordChallengeAttempt } = useUserState();
  const [tab, setTab] = useState<'random' | 'challenges'>('random');
  const activeDomains = useMemo(
    () => getPublishedDomains().filter((d) => getDomainConceptCount(d.id) > 0),
    [],
  );
  const [excludeDomainId, setExcludeDomainId] = useState<string>('');
  const [pick, setPick] = useState<DiscoveryPick | null>(() => {
    const first = getConceptById('information-theory');
    if (first) {
      return {
        kind: 'concept',
        id: `concept-${first.id}`,
        title: first.title,
        category: 'Concept · Mathematics',
        summary: first.summary,
        href: `/concepts/${first.slug}`,
        accentColor: '#58BDAE',
      };
    }
    return pickRandomDiscovery();
  });

  // Challenge filters & spaced-repetition review mode
  const allChallenges = getChallenges();
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'all'>('all');
  const [reviewMissedOnly, setReviewMissedOnly] = useState(false);
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const filteredChallenges = useMemo(() => {
    return allChallenges.filter((ch) => {
      if (difficultyFilter !== 'all' && ch.difficulty !== difficultyFilter) return false;
      if (reviewMissedOnly && state.challengeProgress[ch.id]?.lastResult !== 'wrong') return false;
      return true;
    });
  }, [allChallenges, difficultyFilter, reviewMissedOnly, state.challengeProgress]);

  const safeIdx = filteredChallenges.length > 0 ? challengeIdx % filteredChallenges.length : 0;
  const currentChallenge = filteredChallenges[safeIdx];

  const masteredCount = allChallenges.filter(
    (ch) => state.challengeProgress[ch.id]?.lastResult === 'correct',
  ).length;
  const missedCount = allChallenges.filter(
    (ch) => state.challengeProgress[ch.id]?.lastResult === 'wrong',
  ).length;

  const handleShuffle = () => {
    const next = pickRandomDiscovery(pick?.id, excludeDomainId || undefined);
    if (next) setPick(next);
  };

  const handleChooseOption = (opt: string) => {
    if (!currentChallenge || selectedOption !== null) return;
    setSelectedOption(opt);
    recordChallengeAttempt(currentChallenge.id, opt === currentChallenge.correctAnswer);
  };

  const handleNextChallenge = () => {
    setSelectedOption(null);
    setChallengeIdx((prev) => prev + 1);
  };

  const isCorrect = currentChallenge && selectedOption === currentChallenge.correctAnswer;

  return (
    <div className="container" style={{ paddingBlock: 'var(--space-8)' }}>
      <SeoHead
        title="Discover Something & Knowledge Challenges"
        description="Explore random verified concepts, relationships, and milestones, or test your understanding with sourced Knowverse knowledge challenges."
        canonicalPath="/discover"
        noindex
      />
      <Breadcrumbs items={[{ label: 'Discover' }]} />

      <div className="page-header" style={{ paddingTop: 0 }}>
        <h1>Discover &amp; challenge yourself</h1>
        <p>
          Every random pick and challenge question pulls directly from reviewed, source-backed
          Knowverse entries—never fabricated trivia.
        </p>
      </div>

      <div className="tab-bar" role="tablist" aria-label="Discovery modes">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'random'}
          className={`tab-btn${tab === 'random' ? ' is-active' : ''}`}
          onClick={() => setTab('random')}
        >
          <Compass size={16} aria-hidden="true" style={{ marginRight: 6, verticalAlign: 'text-bottom' }} />
          Random Discovery
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'challenges'}
          className={`tab-btn${tab === 'challenges' ? ' is-active' : ''}`}
          onClick={() => setTab('challenges')}
        >
          <HelpCircle size={16} aria-hidden="true" style={{ marginRight: 6, verticalAlign: 'text-bottom' }} />
          Knowledge Challenges ({allChallenges.length})
        </button>
      </div>

      {tab === 'random' ? (
        <div className="stack-6" style={{ maxWidth: '760px' }}>
          <div className="row-wrap" role="group" aria-label="Discovery scope">
            <label htmlFor="exclude-domain-select" className="muted-text" style={{ fontSize: '0.875rem' }}>
              Exclude domain:
            </label>
            <select
              id="exclude-domain-select"
              className="input"
              style={{ width: 'auto', minWidth: 180 }}
              value={excludeDomainId}
              onChange={(e) => setExcludeDomainId(e.target.value)}
            >
              <option value="">None (include all)</option>
              {activeDomains.map((d) => (
                <option key={d.id} value={d.id}>
                  Outside {d.name}
                </option>
              ))}
            </select>
          </div>

          {pick && (
            <motion.article
              key={pick.id}
              className="surface-card stack-4"
              style={{ padding: 'var(--space-8)' }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <span className="mono-meta" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span className="domain-dot" style={{ backgroundColor: pick.accentColor }} aria-hidden="true" />
                {pick.category}
              </span>
              <h2 style={{ fontSize: '1.75rem' }}>{pick.title}</h2>
              <p style={{ fontSize: '1.02rem', lineHeight: 1.7 }}>{pick.summary}</p>
              <div className="row-wrap" style={{ marginTop: '0.5rem' }}>
                <Link to={pick.href} className="btn btn-primary">
                  Explore
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <button type="button" id="discover-next-btn" className="btn btn-secondary" onClick={handleShuffle}>
                  <RefreshCw size={16} aria-hidden="true" />
                  Discover another
                </button>
              </div>
            </motion.article>
          )}
        </div>
      ) : (
        <div className="stack-6" style={{ maxWidth: '760px' }}>
          {/* Challenge mastery & filters */}
          <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
            <div className="row-wrap">
              <span className="badge" style={{ color: 'var(--success)' }}>
                {masteredCount}/{allChallenges.length} mastered
              </span>
              <button
                type="button"
                className={`pill-filter${difficultyFilter === 'all' ? ' is-active' : ''}`}
                onClick={() => { setDifficultyFilter('all'); setChallengeIdx(0); setSelectedOption(null); }}
              >
                All
              </button>
              {(['beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  className={`pill-filter${difficultyFilter === lvl ? ' is-active' : ''}`}
                  onClick={() => { setDifficultyFilter(lvl); setChallengeIdx(0); setSelectedOption(null); }}
                >
                  {lvl}
                </button>
              ))}
            </div>
            <button
              type="button"
              className={`pill-filter${reviewMissedOnly ? ' is-active' : ''}`}
              onClick={() => { setReviewMissedOnly((r) => !r); setChallengeIdx(0); setSelectedOption(null); }}
            >
              Review missed ({missedCount})
            </button>
          </div>

          {!currentChallenge ? (
            <div className="empty-state">
              <h3>No questions match this filter</h3>
              <p className="muted-text">
                {reviewMissedOnly ? 'You have no missed questions pending review!' : 'Try switching to All difficulties.'}
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => { setReviewMissedOnly(false); setDifficultyFilter('all'); }}
              >
                Reset filters
              </button>
            </div>
          ) : (
            <article className="surface-card stack-4" style={{ padding: 'var(--space-6)' }}>
              <div className="row-between" style={{ flexWrap: 'wrap' }}>
                <div className="row-wrap">
                  <span className="mono-meta">
                    Question {safeIdx + 1} of {filteredChallenges.length}
                  </span>
                  <span className="badge">{currentChallenge.type.replace(/-/g, ' ')}</span>
                  <span className="badge">{currentChallenge.difficulty}</span>
                </div>
                <span className="muted-text" style={{ fontSize: '0.82rem' }}>
                  No timer · Spaced recall
                </span>
              </div>

              <h2 style={{ fontSize: '1.35rem', lineHeight: 1.35 }}>{currentChallenge.question}</h2>

              <div className="stack-3" role="group" aria-label="Answer options">
                {currentChallenge.options.map((opt) => {
                  const chosen = selectedOption === opt;
                  const showCorrect = selectedOption !== null && opt === currentChallenge.correctAnswer;
                  const showWrong = chosen && !isCorrect;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={selectedOption !== null}
                      className={`challenge-option${showCorrect ? ' is-correct' : ''}${showWrong ? ' is-wrong' : ''}`}
                      onClick={() => handleChooseOption(opt)}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div
                  className="callout-beginner stack-3"
                  style={{
                    borderLeftColor: isCorrect ? 'var(--success)' : 'var(--error)',
                    marginTop: '0.5rem',
                  }}
                  role="status"
                  aria-live="polite"
                >
                  <div className="row-wrap">
                    {isCorrect ? (
                      <CheckCircle2 size={18} color="var(--success)" aria-hidden="true" />
                    ) : (
                      <XCircle size={18} color="var(--error)" aria-hidden="true" />
                    )}
                    <strong style={{ color: 'var(--text)' }}>
                      {isCorrect ? 'Correct' : 'Not quite — saved to Review missed'}
                    </strong>
                  </div>
                  <p style={{ fontSize: '0.9375rem', lineHeight: 1.6 }}>{currentChallenge.explanation}</p>
                  <div className="row-wrap">
                    {currentChallenge.conceptIds.map((cid) => {
                      const c = getConceptById(cid);
                      if (!c) return null;
                      return (
                        <Link key={c.id} to={`/concepts/${c.slug}`} className="pill-filter">
                          Read {c.title}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="row-wrap" style={{ justifyContent: 'space-between', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setSelectedOption(null)}
                  disabled={selectedOption === null}
                >
                  <RotateCcw size={15} aria-hidden="true" />
                  Retry
                </button>
                <button type="button" className="btn btn-primary" onClick={handleNextChallenge}>
                  Next question
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </article>
          )}
        </div>
      )}
    </div>
  );
};
