// Layout only: wires useGame to the components, plus page-level preferences, help and hotkeys.
import { useEffect, useRef, useState } from 'react';
import { useGame } from './game/useGame.js';
import { formatMoney } from './game/format.js';
import { loadFlag, PREF_KEYS, saveFlag } from './game/storage.js';
import { Aurora } from './components/ui/Aurora.jsx';
import { LiveAnnouncer, announce } from './components/ui/LiveAnnouncer.jsx';
import { Toast } from './components/ui/Toast.jsx';
import { getMotion } from './components/ui/motion.js';
import { fireSparkAt, SPARK_PRESETS } from './components/ui/ClickSpark.jsx';
import { flyChip } from './components/ui/ChipFly.js';
import { useHotkeys } from './components/ui/useHotkeys.js';
import { Header } from './components/Header.jsx';
import { Table } from './components/Table.jsx';
import { Dock } from './components/Dock.jsx';
import { Footer } from './components/Footer.jsx';
import { WelcomeCard } from './components/WelcomeCard.jsx';
import { HelpSheet } from './components/HelpSheet.jsx';

const CHIP_KEYS = { 1: 5, 2: 25, 3: 100, 4: 500 };

export default function App() {
  const game = useGame({ motion: getMotion, announce });
  const { state, can, actions, view } = game;

  const [fastPlay, setFastPlay] = useState(() => loadFlag(PREF_KEYS.fastPlay));
  useEffect(() => {
    document.documentElement.dataset.fastPlay = String(fastPlay);
    saveFlag(PREF_KEYS.fastPlay, fastPlay);
  }, [fastPlay]);

  const [helpOpen, setHelpOpen] = useState(false);
  const helpBtnRef = useRef(null);
  const [welcome, setWelcome] = useState(() => !loadFlag(PREF_KEYS.seenWelcome));
  const dismissWelcome = () => {
    if (!welcome) return;
    setWelcome(false);
    saveFlag(PREF_KEYS.seenWelcome, true);
  };

  // Phone: the dock is fixed, so the page needs matching bottom padding.
  const dockWrapRef = useRef(null);
  useEffect(() => {
    const el = dockWrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => {
      document.documentElement.style.setProperty('--dock-h', `${Math.ceil(el.getBoundingClientRect().height)}px`);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const chipRefs = useRef({});
  const stateRef = useRef(state);
  stateRef.current = state;

  // MI-1 chip tap: press (CSS), spark, ghost fly to the bet spot, haptic, debounced announcement.
  const onChip = (amount, el) => {
    const s = stateRef.current;
    const baseBet = s.phase === 'settled' ? 0 : s.bet;
    if (!actions.addChip(amount)) return;
    dismissWelcome();
    const source = el ?? chipRefs.current[amount];
    fireSparkAt(source, SPARK_PRESETS.chip);
    requestAnimationFrame(() => flyChip(source, document.getElementById('bet-spot'), `chip-${amount}`));
    navigator.vibrate?.(10);
    const newBet = baseBet + amount;
    announce(`Bet ${formatMoney(newBet)}. Bankroll ${formatMoney(s.bankroll - newBet)}.`, { debounce: 500 });
  };

  useHotkeys((e) => {
    if (helpOpen) return; // the sheet handles Esc itself; game keys are off while it is open
    const key = e.key;
    const tag = e.target?.tagName;
    const onControl = tag === 'BUTTON' || tag === 'A' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    if (key === '?') {
      e.preventDefault();
      setHelpOpen(true);
      return;
    }
    if (key === 'Escape') {
      if (welcome) dismissWelcome();
      return;
    }
    if (view.locked) return; // input is dropped, never queued (MI-7)
    if (CHIP_KEYS[key]) {
      e.preventDefault();
      onChip(CHIP_KEYS[key], chipRefs.current[CHIP_KEYS[key]]);
      return;
    }
    switch (key.toLowerCase()) {
      case 'backspace':
      case 'delete':
        if (can.clearBet) {
          e.preventDefault();
          actions.clearBet();
        }
        return;
      case 'enter':
      case ' ':
        if (onControl) return; // the focused control handles it
        e.preventDefault();
        if (state.phase === 'betting') actions.deal();
        else if (state.phase === 'settled') actions.rebet();
        return;
      case 'n':
        if (state.phase === 'settled') actions.newBet();
        return;
      case 'h':
        actions.hit();
        return;
      case 's':
        actions.stand();
        return;
      case 'd':
        actions.double();
        return;
      case 'p':
        actions.split();
        return;
      default:
    }
  });

  return (
    <>
      <Aurora />
      <div className="shell">
        <div className="column">
          <Header
            ref={helpBtnRef}
            game={game}
            fastPlay={fastPlay}
            onFastPlay={setFastPlay}
            onHelp={() => setHelpOpen(true)}
            motion={getMotion()}
          />
          <main className="column" style={{ gap: 'inherit' }}>
            <Table game={game} />
            <div className="dock-wrap" ref={dockWrapRef}>
              {welcome && state.phase === 'betting' && (
                <WelcomeCard
                  onRules={() => {
                    dismissWelcome();
                    setHelpOpen(true);
                  }}
                  onDismiss={dismissWelcome}
                />
              )}
              <Dock game={game} chipRefs={chipRefs} onChip={onChip} motion={getMotion()} />
            </div>
          </main>
          <Footer />
        </div>
      </div>
      <Toast message={state.message} onDismiss={actions.dismissNotice} />
      <HelpSheet
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        returnFocusRef={helpBtnRef}
        fastPlay={fastPlay}
        onFastPlay={setFastPlay}
        onShowTips={() => {
          actions.resetHints();
          saveFlag(PREF_KEYS.seenWelcome, false);
        }}
        canReset={can.resetBankroll}
        bankroll={view.displayBankroll}
        onReset={actions.resetBankroll}
      />
      <LiveAnnouncer />
    </>
  );
}
