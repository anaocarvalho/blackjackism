// Control dock (style guide §6): status line + hint, then chips / actions / result row / out-of-chips panel.
import { forwardRef, useEffect, useRef, useState } from 'react';
import { GlassButton } from './ui/GlassButton.jsx';
import { CountUp } from './ui/CountUp.jsx';
import { DoubleIcon, HandIcon, PlusIcon, SplitIcon } from './ui/icons.jsx';
import { cn } from './ui/cn.js';
import { formatMoney } from '../game/format.js';
import { STARTING_BANKROLL } from '../game/constants.js';

const KEY_FOR_CHIP = { 5: '1', 25: '2', 100: '3', 500: '4' };

const Chip = forwardRef(function Chip({ amount, enabled, locked, onAdd }, ref) {
  const [tip, setTip] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const soft = !enabled && !locked; // can't afford: aria-disabled with a reason (MI-7)
  return (
    <span className="btn-wrap">
      <button
        ref={ref}
        type="button"
        className={cn('chip', `chip-${amount}`)}
        aria-label={`Add ${formatMoney(amount)} chip`}
        aria-disabled={!enabled || undefined}
        aria-keyshortcuts={KEY_FOR_CHIP[amount]}
        title={soft ? 'Not enough chips' : undefined}
        onClick={(e) => {
          if (!enabled) {
            if (soft) {
              setTip(true);
              clearTimeout(timer.current);
              timer.current = setTimeout(() => setTip(false), 2000);
            }
            return;
          }
          onAdd(amount, e.currentTarget);
        }}
      >
        <span className="chip-inlay" aria-hidden="true">{`$${amount}`}</span>
      </button>
      {tip && <span className="tooltip" role="status">Not enough chips</span>}
    </span>
  );
});

function ChipTray({ game, chipRefs, onChip }) {
  return (
    <div className="chip-tray" role="group" aria-label="Chips">
      {game.view.chips.map((amount) => (
        <Chip
          key={amount}
          ref={(el) => {
            chipRefs.current[amount] = el;
          }}
          amount={amount}
          enabled={game.can.addChip(amount)}
          locked={game.view.locked}
          onAdd={onChip}
        />
      ))}
    </div>
  );
}

function OutOfChips({ bankroll, onReset, resetRef }) {
  return (
    <div className="out-of-chips" role="region" aria-label="Out of chips">
      <h2>Out of chips</h2>
      <p>That&rsquo;s this bankroll done. It&rsquo;s play money, so you can start fresh whenever you like.</p>
      {bankroll > 0 && <p>{`You have ${formatMoney(bankroll)} left, less than the smallest chip.`}</p>}
      <GlassButton ref={resetRef} variant="primary" onClick={onReset}>
        {`Reset to ${formatMoney(STARTING_BANKROLL)}`}
      </GlassButton>
    </div>
  );
}

export function Dock({ game, chipRefs, onChip, motion }) {
  const { state, can, actions, view } = game;
  const { phase, bet } = state;
  const hitRef = useRef(null);
  const rebetRef = useRef(null);
  const newBetRef = useRef(null);
  const resetRef = useRef(null);

  const mode = view.outOfChips && (phase === 'betting' || view.showResult)
    ? 'out'
    : phase === 'betting'
      ? 'betting'
      : phase === 'settled' && view.showResult
        ? 'result'
        : 'playing';

  // Focus moves to the first useful control in each phase (Kai, persona K).
  const focusIfLost = (el) => {
    if (!el) return;
    const a = document.activeElement;
    if (!a || a === document.body || a.disabled || !document.contains(a) || a.closest('.dock')) el.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (mode === 'playing' && phase === 'playerTurn' && can.hit) focusIfLost(hitRef.current);
    if (mode === 'result') focusIfLost(rebetRef.current ?? newBetRef.current);
    if (mode === 'out') focusIfLost(resetRef.current);
  }, [mode, phase, can.hit, state.activeHand]);

  const reset = () => {
    if (actions.resetBankroll()) {
      requestAnimationFrame(() => chipRefs.current[25]?.focus({ preventScroll: true }));
    }
  };

  const clear = () => {
    actions.clearBet();
    requestAnimationFrame(() => chipRefs.current[25]?.focus({ preventScroll: true }));
  };

  return (
    <section className="dock glass-strong" aria-label="Controls">
      <div className="status">
        <div className="status-line">{view.status || ' '}</div>
        {view.hint && <div className="status-hint">{view.hint}</div>}
      </div>

      {mode === 'out' && <OutOfChips bankroll={state.bankroll} onReset={reset} resetRef={resetRef} />}

      {mode === 'betting' && (
        <div className="dock-row betting">
          <ChipTray game={game} chipRefs={chipRefs} onChip={onChip} />
          <div className={cn('bet-readout')} aria-label={`Bet ${formatMoney(bet)}`}>
            <span aria-hidden="true">Bet </span>
            <CountUp value={bet} duration={motion.fast} format={formatMoney} />
          </div>
          <div className="bet-buttons">
            <GlassButton variant="ghost" disabled={!can.clearBet} onClick={clear} keycap="⌫">
              Clear
            </GlassButton>
            <GlassButton variant="primary" disabled={!can.deal} onClick={actions.deal} keycap="↵">
              Deal
            </GlassButton>
          </div>
        </div>
      )}

      {mode === 'playing' && (
        <div className="action-row" role="group" aria-label="Actions">
          <GlassButton ref={hitRef} icon={<PlusIcon />} keycap="H" disabled={!can.hit} onClick={actions.hit} aria-keyshortcuts="H">
            Hit
          </GlassButton>
          <GlassButton icon={<HandIcon />} keycap="S" disabled={!can.stand} onClick={actions.stand} aria-keyshortcuts="S">
            Stand
          </GlassButton>
          <GlassButton
            icon={<DoubleIcon />}
            keycap="D"
            disabled={!can.double && !(can.doubleNoFunds && !view.locked)}
            reason={can.doubleNoFunds && !view.locked ? 'Not enough chips to double' : undefined}
            onClick={actions.double}
            aria-keyshortcuts="D"
          >
            Double
          </GlassButton>
          <GlassButton
            icon={<SplitIcon />}
            keycap="P"
            disabled={!can.split && !(can.splitNoFunds && !view.locked)}
            reason={can.splitNoFunds && !view.locked ? 'Not enough chips to split' : undefined}
            onClick={actions.split}
            aria-keyshortcuts="P"
          >
            Split
          </GlassButton>
        </div>
      )}

      {mode === 'result' && (
        <div className="result-row">
          <ChipTray game={game} chipRefs={chipRefs} onChip={onChip} />
          <GlassButton ref={newBetRef} variant="ghost" keycap="N" onClick={actions.newBet} disabled={!can.nextRound}>
            New bet
          </GlassButton>
          {can.rebet && (
            <GlassButton ref={rebetRef} variant="primary" onClick={actions.rebet}>
              {`Rebet ${formatMoney(state.lastBet)} & deal`}
            </GlassButton>
          )}
        </div>
      )}
    </section>
  );
}
