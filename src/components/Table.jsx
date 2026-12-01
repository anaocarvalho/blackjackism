// Table panel (style guide §6): dealer zone / fixed-height banner slot / player zone.
import { useEffect, useRef } from 'react';
import { DealerArea } from './DealerArea.jsx';
import { PlayerHand } from './PlayerHand.jsx';
import { ResultBanner } from './ResultBanner.jsx';
import { EmptySlot } from './Card.jsx';
import { BetStack } from './BetStack.jsx';
import { cn } from './ui/cn.js';

export function Table({ game }) {
  const { state, view } = game;
  const { phase, hands, activeHand, dealer, bet } = state;

  // Cards already shown once don't animate again (e.g. the card that moves to a new hand on split).
  const seen = useRef(new Set());
  useEffect(() => {
    if (hands.length === 0 && dealer.cards.length === 0) seen.current.clear();
    for (const h of hands) for (const c of h.cards) seen.current.add(c.id);
    for (const c of dealer.cards) seen.current.add(c.id);
  });
  const isNew = (id) => !seen.current.has(id);

  const playing = phase === 'playerTurn';
  const celebrate = view.showResult && view.summary?.kind === 'blackjack';

  return (
    <section className="table-panel glass" aria-label="Blackjack table">
      <p className="pm1">Free to play · Play money only · No real money involved</p>
      <DealerArea
        cards={dealer.cards}
        holeHidden={view.dealerHoleHidden}
        peeking={view.uiStatus === 'peek'}
        dealerActive={view.uiStatus === 'dealer'}
        isNew={isNew}
      />
      <div className="banner-slot">{view.showResult && <ResultBanner key={state.round} summary={view.summary} />}</div>
      <div className="zone">
        <span className="zone-label">You</span>
        {hands.length === 0 ? (
          <div className="bet-spot">
            <div id="bet-spot" className={cn(bet > 0 && 'pop')}>
              {bet > 0 ? <BetStack key={bet} amount={bet} /> : <span className="bet-total" style={{ opacity: 0 }}>$0</span>}
            </div>
            <div className="fan">
              <EmptySlot />
              <EmptySlot />
            </div>
          </div>
        ) : (
          <div className={cn('hands-row', hands.length > 2 && 'many')}>
            {hands.map((hand, i) => (
              <PlayerHand
                key={hand.id}
                hand={hand}
                index={i}
                count={hands.length}
                active={playing && i === activeHand}
                dimmed={(phase === 'playerTurn' && hands.length > 1 && i !== activeHand) || phase === 'dealerTurn'}
                showResult={view.showResult}
                isNew={isNew}
                celebrate={celebrate && hand.result === 'blackjack'}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
