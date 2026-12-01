// Recreated by hand from React Bits "Aurora" (https://reactbits.dev/backgrounds/aurora). Original licence: MIT + Commons Clause.
// VC-1: CSS radial gradients drifting on transform only (no WebGL, no ogl). Paused while the tab is hidden.
import { useEffect, useState } from 'react';

export function Aurora() {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);
  return (
    <div className={`aurora${paused ? ' is-paused' : ''}`} aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
  );
}
