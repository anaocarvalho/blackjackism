// Dealer zone: hole card face down until revealed (MI-5), "7 + ?" badge while hidden.
import { Card, EmptySlot } from './Card.jsx';
import { TotalBadge, badgeDelayFor } from './TotalBadge.jsx';
import { handGroupLabel, totalText } from '../game/messages.js';

export function DealerArea({ cards, holeHidden, peeking, dealerActive, isNew }) {
  const label = handGroupLabel({ cards, isDealer: true, holeHidden });
  let badge = '';
  if (cards.length) {
    badge = holeHidden ? `${cards[0].rank === 'A' ? 'A' : totalText(cards.slice(0, 1))} + ?` : totalText(cards);
  }
  return (
    <div className="zone">
      <span className="zone-label">
        {dealerActive && <span className="dot" aria-hidden="true" />}
        Dealer
      </span>
      <div className="hand hand-dealer" role="group" aria-label={label}>
        <div className="fan">
          {cards.length === 0 ? (
            <>
              <EmptySlot />
              <EmptySlot />
            </>
          ) : (
            cards.map((card, i) => (
              <Card
                key={card.id}
                card={card}
                faceDown={i === 1 && holeHidden}
                peeking={i === 1 && peeking}
                animate={isNew(card.id)}
              />
            ))
          )}
        </div>
        <div style={{ minHeight: 28 }}>
          {badge && <TotalBadge key={badge} text={badge} delay={badgeDelayFor(cards, isNew)} />}
        </div>
      </div>
    </div>
  );
}
