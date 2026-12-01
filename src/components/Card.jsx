// VC-5 Card + CardBack + DrawnFace, IC-5 FlipCard, IC-6 DealSlide (CSS; fallback shoe offset per MI-4).
// The deal animation is latched at mount, so re-renders never replay or cut it short.
import { useEffect, useRef, useState } from 'react';
import { cn } from './ui/cn.js';
import { cardName } from '../game/format.js';
import { USE_API_CARD_IMAGES } from '../game/constants.js';

const SUIT_GLYPH = { S: '♠', H: '♥', D: '♦', C: '♣' };
const COURT = new Set(['J', 'Q', 'K', 'A']);

/** Corner index: rank over suit. Sized so it fits inside the visible strip of an overlapped card. */
function CornerIndex({ rank, glyph, flipped = false }) {
  return (
    <span className={cn('face-index', flipped && 'is-flipped')}>
      <span className="face-rank">{rank}</span>
      <span className="face-pip">{glyph}</span>
    </span>
  );
}

/**
 * Our own card face (Ace's legibility ruling): white face, large corner indices (top-left and,
 * rotated 180deg, bottom-right), and a large centre suit glyph, or the J/Q/K/A letter over its suit.
 * Decorative: the accessible name lives on the labelled `.card` wrapper.
 */
export function DrawnFace({ card }) {
  const red = card.suit === 'H' || card.suit === 'D';
  const glyph = SUIT_GLYPH[card.suit];
  return (
    <div className={cn('drawn-face', red && 'is-red')} aria-hidden="true">
      <CornerIndex rank={card.rank} glyph={glyph} />
      <span className={cn('face-centre', COURT.has(card.rank) && 'is-court')}>
        {COURT.has(card.rank) ? (
          <>
            <span className="face-centre-letter">{card.rank}</span>
            <span className="face-centre-pip">{glyph}</span>
          </>
        ) : (
          <span className="face-centre-pip">{glyph}</span>
        )}
      </span>
      <CornerIndex rank={card.rank} glyph={glyph} flipped />
    </div>
  );
}

export function CardBack() {
  return (
    <div className="back-inner">
      <span className="back-diamond" />
    </div>
  );
}

export function Card({ card, faceDown = false, animate = false, peeking = false }) {
  const [dealIn, setDealIn] = useState(animate);
  // The API image path stays behind USE_API_CARD_IMAGES (off by default); a failed image falls back too.
  const [failed, setFailed] = useState(!USE_API_CARD_IMAGES || !card.image);
  const [pop, setPop] = useState(false);
  const wasDown = useRef(faceDown);

  useEffect(() => {
    if (wasDown.current && !faceDown) setPop(true); // MI-5 flip: scale 1 -> 1.04 -> 1
    wasDown.current = faceDown;
  }, [faceDown]);

  return (
    <div
      className={cn('card', dealIn && 'deal-in')}
      style={{ '--seq': card.seq ?? 0 }}
      role="img"
      aria-label={faceDown ? 'face-down card' : cardName(card)}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) setDealIn(false);
      }}
    >
      <div className={cn('card-tilt', peeking && 'is-peeking')}>
        <div
          className={cn('card-inner', faceDown && 'is-down', pop && 'flip-pop')}
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget) setPop(false);
          }}
        >
          <div className="card-face card-front" aria-hidden="true">
            {/* The hole card's face isn't in the DOM until it is revealed. */}
            {!faceDown &&
              (failed ? (
                <DrawnFace card={card} />
              ) : (
                <img src={card.image} alt="" draggable="false" decoding="async" onError={() => setFailed(true)} />
              ))}
          </div>
          <div className="card-face card-back" aria-hidden="true">
            <CardBack />
          </div>
        </div>
      </div>
    </div>
  );
}

export function EmptySlot() {
  return <div className="card-slot-empty" aria-hidden="true" />;
}
