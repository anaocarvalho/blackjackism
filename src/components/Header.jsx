// Header bar (style guide §5): wordmark, help "?", Fast play switch, shoe indicator, bankroll pill + delta pill.
import { forwardRef } from 'react';
import { CountUp } from './ui/CountUp.jsx';
import { Switch } from './ui/Switch.jsx';
import { ShoeIcon } from './ui/icons.jsx';
import { cn } from './ui/cn.js';
import { formatMoney, formatSigned } from '../game/format.js';

function ShoePill({ shoe, shuffling }) {
  const offline = shoe.mode === 'local';
  const full = shuffling ? 'Shuffling…' : `6-deck shoe · ${shoe.remaining} cards${offline ? ' · offline deck' : ''}`;
  return (
    <span className="pill shoe-pill glass-inset" role="img" aria-label={full} title={full} data-shoe-mode={shoe.mode}>
      <ShoeIcon />
      {shuffling ? (
        <span>Shuffling…</span>
      ) : (
        <>
          <span className="shoe-long tabular">{`6-deck shoe · ${shoe.remaining} cards`}</span>
          <span className="shoe-short tabular">{shoe.remaining}</span>
          {offline && <span className="offline-dot" />}
          {offline && <span className="offline-text shoe-long">offline deck</span>}
        </>
      )}
    </span>
  );
}

export const Header = forwardRef(function Header({ game, fastPlay, onFastPlay, onHelp, motion }, helpRef) {
  const { state, view } = game;
  const net = state.roundReturned - state.roundStake;
  const showDelta = view.showResult && state.hands.length > 0 && net !== 0;
  const duration = state.phase === 'settled' ? motion.result : motion.fast;
  return (
    <header className="app-header glass-lite">
      <h1 className="wordmark">Blackjackism</h1>
      <div className="header-right">
        <button ref={helpRef} type="button" className="help-btn" onClick={onHelp} aria-label="How to play" aria-keyshortcuts="?">
          <span className="glass-inset" aria-hidden="true">?</span>
        </button>
        <Switch checked={fastPlay} onChange={onFastPlay} label="Fast play" />
        <ShoePill shoe={state.shoe} shuffling={view.shuffling} />
        <div className="bank-wrap">
          <span className="pill bank-pill" title="Play-money balance" data-testid="bankroll">
            <span className="sr-only">{`Play-money balance ${formatMoney(view.displayBankroll)}`}</span>
            <span className="bank-label" aria-hidden="true">Bankroll</span>
            <span aria-hidden="true">
              <CountUp className="bank-amount" value={view.displayBankroll} duration={duration} format={formatMoney} />
            </span>
          </span>
          {showDelta && (
            <span key={state.round} className={cn('delta-pill', net > 0 ? 'is-gain' : 'is-loss')} aria-hidden="true">
              {formatSigned(net)}
            </span>
          )}
        </div>
      </div>
    </header>
  );
});
