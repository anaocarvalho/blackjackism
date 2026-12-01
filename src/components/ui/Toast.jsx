// Recreated by hand from 21st.dev "Sonner" by shadcn (https://21st.dev/shadcn/sonner). Original licence: MIT.
// IC-3 / VC-8 / MI-19: one toast slot, role="status", auto-dismiss after --dur-toast (paused on
// hover or focus-within), Esc dismisses, never takes focus. The once-per-session guard lives in useGame.
import { useEffect, useRef, useState } from 'react';
import { GlassButton } from './GlassButton.jsx';
import { WarnIcon } from './icons.jsx';
import { getMotion } from './motion.js';

export function Toast({ message, onDismiss }) {
  const [leaving, setLeaving] = useState(false);
  const [paused, setPaused] = useState(false);
  const remaining = useRef(5000);
  const startedAt = useRef(0);
  const leaveTimer = useRef(0);

  const close = () => {
    if (leaving) return;
    setLeaving(true);
    leaveTimer.current = setTimeout(() => {
      setLeaving(false);
      onDismiss();
    }, getMotion().fast);
  };
  const closeRef = useRef(close);
  closeRef.current = close;

  useEffect(() => {
    if (!message) return undefined;
    remaining.current = getMotion().toast;
    setLeaving(false);
    return () => clearTimeout(leaveTimer.current);
  }, [message]);

  useEffect(() => {
    if (!message || paused) return undefined;
    startedAt.current = Date.now();
    const t = setTimeout(() => closeRef.current(), remaining.current);
    return () => {
      clearTimeout(t);
      remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt.current));
    };
  }, [message, paused]);

  useEffect(() => {
    if (!message) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !document.querySelector('[role="dialog"]')) closeRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [message]);

  if (!message) return null;
  return (
    <div
      className={`toast glass-overlay${leaving ? ' is-leaving' : ''}`}
      role="status"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span className="toast-icon"><WarnIcon /></span>
      <div style={{ flex: 1 }}>
        <div className="toast-title">{message.title}</div>
        <div className="toast-body">{message.body}</div>
      </div>
      <GlassButton variant="ghost" onClick={close}>Dismiss</GlassButton>
    </div>
  );
}
