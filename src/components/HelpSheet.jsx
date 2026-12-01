// Recreated by hand from 21st.dev "Sheet" by shadcn (https://21st.dev/shadcn/sheet). Original licence: MIT.
// VC-9 look + MI-22 behaviour: role="dialog" aria-modal, focus trapped, Esc / close / backdrop close it,
// focus returns to "?". Radix Dialog replaced with ~40 lines of plain React.
import { useEffect, useRef, useState } from 'react';
import { GlassButton } from './ui/GlassButton.jsx';
import { Switch } from './ui/Switch.jsx';
import { formatMoney } from '../game/format.js';
import { STARTING_BANKROLL } from '../game/constants.js';

const FOCUSABLE = 'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function HelpSheet({ open, onClose, returnFocusRef, fastPlay, onFastPlay, onShowTips, canReset, bankroll, onReset }) {
  const panelRef = useRef(null);
  const [confirming, setConfirming] = useState(false);
  const [tipsCleared, setTipsCleared] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    setConfirming(false);
    setTipsCleared(false);
    const panel = panelRef.current;
    panel?.querySelector(FOCUSABLE)?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !panel) return;
      const items = [...panel.querySelectorAll(FOCUSABLE)];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    const returnTo = returnFocusRef?.current;
    return () => {
      document.removeEventListener('keydown', onKey, true);
      returnTo?.focus?.();
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open) return null;
  return (
    <>
      <div className="sheet-backdrop" onClick={onClose} aria-hidden="true" />
      <div ref={panelRef} className="sheet glass-overlay" role="dialog" aria-modal="true" aria-labelledby="help-title">
        <div className="sheet-head">
          <h2 id="help-title">How to play</h2>
          <GlassButton variant="ghost" onClick={onClose} aria-label="Close help">Close</GlassButton>
        </div>

        <h3>How to win</h3>
        <p>Get closer to 21 than the dealer without going over. Going over 21 is a bust and loses straight away.</p>

        <h3>Card values</h3>
        <p>2 to 10 count their number. Jack, Queen and King count 10. An ace counts 11 or 1, whichever helps.</p>

        <h3>Your moves</h3>
        <ul>
          <li><strong>Hit:</strong> take another card.</li>
          <li><strong>Stand:</strong> keep your total and end your turn.</li>
          <li><strong>Double:</strong> double your bet, take exactly one card, then stand.</li>
          <li><strong>Split:</strong> turn a pair into two hands, each with its own bet.</li>
        </ul>

        <h3>Payouts</h3>
        <ul>
          <li>Blackjack pays 3:2</li>
          <li>Win pays 1:1</li>
          <li>Push returns your bet</li>
        </ul>

        <h3>House rules</h3>
        <p>6 decks. Dealer stands on all 17s. Double after split allowed. Up to 4 hands. No insurance or surrender.</p>

        <h3>Keyboard shortcuts</h3>
        <table className="kbd-table">
          <tbody>
            <tr><td>1 / 2 / 3 / 4</td><td>Add $5 / $25 / $100 / $500 chip</td></tr>
            <tr><td>Backspace</td><td>Clear bet</td></tr>
            <tr><td>Enter / Space</td><td>Deal, or Rebet &amp; deal</td></tr>
            <tr><td>N</td><td>New bet</td></tr>
            <tr><td>H / S / D / P</td><td>Hit / Stand / Double / Split</td></tr>
            <tr><td>?</td><td>Open help</td></tr>
            <tr><td>Esc</td><td>Close help or messages</td></tr>
          </tbody>
        </table>

        <h3>Settings</h3>
        <div className="settings-row">
          <Switch checked={fastPlay} onChange={onFastPlay} label="Fast play" />
        </div>
        <div className="settings-row">
          <GlassButton
            variant="ghost"
            onClick={() => {
              onShowTips();
              setTipsCleared(true);
            }}
          >
            Show tips again
          </GlassButton>
          {tipsCleared && <span role="status">Tips will show again.</span>}
        </div>
        <div className="settings-row">
          <GlassButton
            variant="ghost"
            onClick={() => setConfirming(true)}
            reason={canReset ? undefined : 'Finish this round first'}
          >
            Reset bankroll
          </GlassButton>
        </div>
        {confirming && canReset && (
          <div className="confirm glass-inset" role="group" aria-label="Confirm reset">
            <p>{`Start over with ${formatMoney(STARTING_BANKROLL)} in play money? Your current ${formatMoney(bankroll)} will be replaced.`}</p>
            <div className="settings-row">
              <GlassButton
                variant="primary"
                onClick={() => {
                  onReset();
                  setConfirming(false);
                  onClose();
                }}
              >
                Reset
              </GlassButton>
              <GlassButton variant="ghost" onClick={() => setConfirming(false)}>Cancel</GlassButton>
            </div>
          </div>
        )}

        <p className="sheet-foot">Play money only. No real money, prizes or purchases.</p>
      </div>
    </>
  );
}
