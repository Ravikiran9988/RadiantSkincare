import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Icon } from '../GlowIcon.jsx';
import {
  getLearningFlashcardDeck,
  getLearningFlashcardDeckForStudy,
  getLearningFlashcardDecks,
  getLearningFlashcardsProgress,
  reviewLearningFlashcard,
} from '../../services/api.js';
import { getAcademyMeta } from '../../utils/learningUtils.js';

function FlashcardsSection({ isLoggedIn, onProgressChange }) {
  const [decks, setDecks] = useState([]);
  const [academyFilter, setAcademyFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [activeDeck, setActiveDeck] = useState(null);
  const [cards, setCards] = useState([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [savingReview, setSavingReview] = useState(false);

  const loadDecks = useCallback(async () => {
    setLoading(true);
    try {
      if (isLoggedIn) {
        const res = await getLearningFlashcardsProgress();
        setDecks(res?.data?.decks || []);
      } else {
        const res = await getLearningFlashcardDecks({
          academy: academyFilter !== 'all' ? academyFilter : undefined,
          search: search.trim() || undefined,
        });
        setDecks(res?.data?.items || []);
      }
    } catch {
      toast.error('Unable to load flashcard decks.');
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn, academyFilter, search]);

  useEffect(() => {
    loadDecks();
  }, [loadDecks]);

  const openDeck = async (deck) => {
    try {
      const res = isLoggedIn
        ? await getLearningFlashcardDeckForStudy(deck.deckCode)
        : await getLearningFlashcardDeck(deck.deckCode);
      setActiveDeck(res?.data?.deck || deck);
      setCards(res?.data?.cards || []);
      setCardIndex(0);
      setFlipped(false);
      setShowHint(false);
    } catch {
      toast.error('Unable to open flashcard deck.');
    }
  };

  const handleReview = async (status) => {
    const current = cards[cardIndex];
    if (!current) return;
    if (!isLoggedIn) {
      toast.info('Sign in to save understood/needs-revision progress across sessions.');
      setFlipped(false);
      setShowHint(false);
      setCardIndex((prev) => (prev + 1 < cards.length ? prev + 1 : 0));
      return;
    }
    setSavingReview(true);
    try {
      const { data } = await reviewLearningFlashcard(current.id, status);
      setCards((prev) =>
        prev.map((c) =>
          c.id === current.id
            ? { ...c, userProgress: data?.progress || { status } }
            : c
        )
      );
      if (data?.newlyAwardedBadges?.length > 0) {
        data.newlyAwardedBadges.forEach((b) =>
          toast.success(`Badge earned: ${b.title}!`)
        );
      } else {
        toast.success(
          status === 'understood' ? 'Marked as understood.' : 'Saved for revision practice.'
        );
      }
      if (onProgressChange) onProgressChange();
      setFlipped(false);
      setShowHint(false);
      if (cardIndex + 1 < cards.length) {
        setCardIndex(cardIndex + 1);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save card status.');
    } finally {
      setSavingReview(false);
    }
  };

  const filteredDecks = decks.filter((d) => {
    if (academyFilter !== 'all' && d.academy !== academyFilter) return false;
    if (search.trim()) {
      const hay = `${d.title} ${d.description || ''} ${d.topic} ${d.academy}`.toLowerCase();
      if (!hay.includes(search.trim().toLowerCase())) return false;
    }
    return true;
  });

  const currentCard = cards[cardIndex] || null;

  return (
    <section aria-label="Interactive Flashcards">
      <div className="lh-section-header">
        <div>
          <h2 className="lh-section-title">Interactive Flashcards ({filteredDecks.length} Decks)</h2>
          <p className="lh-section-subtitle">
            Flip question-and-answer cards for active recall. Sign in to mark cards as Understood or Needs Revision.
          </p>
        </div>
        <div className="rh-actions">
          <select
            className="form-select"
            aria-label="Filter flashcards by academy"
            value={academyFilter}
            onChange={(e) => setAcademyFilter(e.target.value)}
          >
            <option value="all">All Academies</option>
            <option value="skincare">Skincare</option>
            <option value="haircare">Haircare</option>
            <option value="ingredients">Ingredients</option>
            <option value="products">Products</option>
            <option value="routines">Routines</option>
            <option value="safety">Safety</option>
          </select>
          <input
            type="search"
            className="form-input rh-filter-input"
            aria-label="Search flashcard decks"
            placeholder="Search deck topic..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Active Flashcard Flip Viewer */}
      {activeDeck && currentCard && (
        <div className="lh-flash-stage" role="region" aria-label={`Studying ${activeDeck.title}`}>
          <div className="rh-header" style={{ marginBottom: '0.85rem' }}>
            <div>
              <span className={`rh-badge ${getAcademyMeta(activeDeck.academy).badgeClass}`}>
                {getAcademyMeta(activeDeck.academy).shortLabel} · Card {cardIndex + 1} of {cards.length}
              </span>
              <h3 style={{ margin: '0.3rem 0 0' }}>{activeDeck.title}</h3>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setActiveDeck(null);
                setCards([]);
                loadDecks();
              }}
            >
              Close Deck
            </button>
          </div>

          <button
            type="button"
            className={`lh-flashcard${flipped ? ' flipped' : ''}`}
            onClick={() => setFlipped((f) => !f)}
            aria-pressed={flipped}
            aria-label={flipped ? 'Flashcard answer shown. Click to show question.' : 'Flashcard question shown. Click to flip and reveal answer.'}
          >
            <span className="lh-flashcard-tag">
              {flipped ? 'Answer' : 'Question'} · #{currentCard.topic}
              {currentCard.userProgress?.status === 'understood' ? ' · Understood ✓' : ''}
              {currentCard.userProgress?.status === 'needs_revision' ? ' · Needs Revision' : ''}
            </span>
            <span className="lh-flashcard-body">
              {flipped ? currentCard.backAnswer : currentCard.frontQuestion}
            </span>
            <span className="lh-flashcard-cta">
              <Icon name="refresh" size={14} /> Click or press Enter to {flipped ? 'view question' : 'reveal answer'}
            </span>
          </button>

          {currentCard.hint && !flipped && (
            <div style={{ marginTop: '0.65rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowHint((h) => !h)}
              >
                {showHint ? 'Hide Hint' : 'Show Hint'}
              </button>
              {showHint && (
                <p className="rh-muted" style={{ margin: '0.4rem 0 0', fontSize: '0.88rem' }}>
                  Hint: {currentCard.hint}
                </p>
              )}
            </div>
          )}

          <div className="lh-flash-controls">
            <div className="rh-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={cardIndex <= 0}
                onClick={() => {
                  setCardIndex((i) => Math.max(0, i - 1));
                  setFlipped(false);
                  setShowHint(false);
                }}
              >
                ← Prev
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={cardIndex >= cards.length - 1}
                onClick={() => {
                  setCardIndex((i) => Math.min(cards.length - 1, i + 1));
                  setFlipped(false);
                  setShowHint(false);
                }}
              >
                Next →
              </button>
            </div>
            <div className="rh-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={savingReview}
                onClick={() => handleReview('needs_revision')}
              >
                Needs Revision
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={savingReview}
                onClick={() => handleReview('understood')}
              >
                Understood ✓
              </button>
            </div>
          </div>

          {activeDeck.courseCode && (
            <p className="rh-muted" style={{ margin: '0.75rem 0 0', fontSize: '0.82rem' }}>
              Related course:{' '}
              <Link to={`/learning/courses/${encodeURIComponent(activeDeck.courseCode)}`}>
                Open full course lessons →
              </Link>
            </p>
          )}
        </div>
      )}

      {loading ? (
        <section className="rh-panel"><p className="rh-muted">Loading flashcard decks…</p></section>
      ) : filteredDecks.length === 0 ? (
        <section className="rh-panel"><p className="rh-muted">No flashcard decks match your filter.</p></section>
      ) : (
        <div className="lh-course-grid">
          {filteredDecks.map((d) => {
            const meta = getAcademyMeta(d.academy);
            return (
              <article key={d.deckCode} className="lh-course-card">
                <div>
                  <div className="lh-course-meta" style={{ marginBottom: '0.45rem' }}>
                    <span className={`rh-badge ${meta.badgeClass}`}>{meta.shortLabel}</span>
                    <span className="rh-badge rh-badge--muted">{d.difficulty}</span>
                    <span className="rh-badge rh-badge--info">{d.cardCount} cards</span>
                  </div>
                  <h3 className="lh-course-title">{d.title}</h3>
                  <p className="rh-muted" style={{ fontSize: '0.86rem', margin: '0.4rem 0 0.7rem' }}>
                    {d.description}
                  </p>
                  {isLoggedIn && (
                    <div style={{ marginBottom: '0.65rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.25rem' }}>
                        <span>{d.understoodCount || 0} understood · {d.needsRevisionCount || 0} to revise</span>
                        <strong>{d.masteryPct || 0}%</strong>
                      </div>
                      <div className="lh-progress-track">
                        <div className="lh-progress-fill" style={{ width: `${d.masteryPct || 0}%` }} />
                      </div>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => openDeck(d)}
                >
                  Practice Deck →
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default FlashcardsSection;
