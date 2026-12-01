// One player hand: bet stack, fan, total badge, active ring (MI-9), bust shake (MI-12), result pill.
import { useEffect, useRef } from 'react';
import { Card } from './Card.jsx';
import { BetStack } from './BetStack.jsx';
import { TotalBadge, badgeDelayFor } from './TotalBadge.jsx';
import { cn } from './ui/cn.js';
import { fireSparkAt, SPARK_PRESETS } from './ui/ClickSpark.jsx';
import { handGroupLabel, handResultText, totalText } from '../game/messages.js';
import { handTotal } from '../rules/index.js';

export function PlayerHand({ hand, index, count, active, dimmed, showResult, isNew, celebrate }) {
  const ref = useRef(null);
  const bust = handTotal(hand.cards).total > 21;
  const text = totalText(hand.cards, { fromSplit: hand.fromSplit });
  const result = showResult ? hand.result : null;

  useEffect(() => {
    if (active && count > 2) ref.current?.scrollIntoView?.({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [active, count]);

  // MI-13: one blackjack burst per round, from the hand's centre.
  useEffect(() => {
    if (celebrate) {
      fireSparkAt(ref.current, SPARK_PRESETS.blackjack);
      navigator.vibrate?.([10, 40, 10]);
    }
  }, [celebrate]);

  const groupLabel = handGroupLabel({ cards: hand.cards, index, count });
  return (
    <div
      ref={ref}
      role="group"
      aria-label={groupLabel}
      className={cn(
        'hand glass-inset',
        active && 'is-active',
        bust && 'is-bust do-shake',
        !bust && (dimmed || (result && (result === 'lose'))) && 'is-dim',
        result === 'win' && 'glow-win',
        result === 'blackjack' && 'glow-blackjack',
      )}
    >
      <div className="hand-head">
        {result ? (
          <span className={cn('result-pill', result)}>{handResultText(hand)}</span>
        ) : (
          count > 1 && (
            <span className="hand-label">
              {active && <span className="dot" aria-hidden="true" />}
              {active ? `Hand ${index + 1} of ${count}` : `Hand ${index + 1}`}
            </span>
          )
        )}
        <BetStack amount={hand.bet} doubled={hand.doubled} />
      </div>
      <div className="fan">
        {hand.cards.map((card) => (
          <Card key={card.id} card={card} animate={isNew(card.id)} />
        ))}
      </div>
      <div style={{ minHeight: 28 }}>
        {text && <TotalBadge key={text} text={text} delay={badgeDelayFor(hand.cards, isNew)} />}
      </div>
    </div>
  );
}
