// Recreated by hand from 21st.dev "Button" by shadcn (https://21st.dev/shadcn/button). Original licence: MIT.
// VC-3 + MI-6/MI-7: variants 'action' | 'primary' | 'ghost'. cva/clsx/tailwind-merge replaced by cn().
// Rule-based disables use `disabled`; bankroll-based ones use aria-disabled + a reason tooltip (2 s).
import { forwardRef, useEffect, useId, useRef, useState } from 'react';
import { cn } from './cn.js';

export const GlassButton = forwardRef(function GlassButton(
  { variant = 'action', icon, keycap, disabled, reason, onClick, className, children, ...rest },
  ref,
) {
  const [tip, setTip] = useState(false);
  const timer = useRef(0);
  const reasonId = useId();
  useEffect(() => () => clearTimeout(timer.current), []);
  const softDisabled = !disabled && Boolean(reason);

  const handleClick = (e) => {
    if (softDisabled) {
      e.preventDefault();
      setTip(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setTip(false), 2000);
      return;
    }
    onClick?.(e);
  };

  return (
    <span className="btn-wrap">
      <button
        ref={ref}
        type="button"
        className={cn('btn', variant === 'primary' && 'btn-primary', variant === 'ghost' && 'btn-ghost', className)}
        disabled={disabled}
        aria-disabled={softDisabled || undefined}
        aria-describedby={softDisabled ? reasonId : undefined}
        onClick={handleClick}
        {...rest}
      >
        {icon}
        <span>{children}</span>
        {keycap && <kbd className="keycap" aria-hidden="true">{keycap}</kbd>}
      </button>
      {softDisabled && (
        <span id={reasonId} className={tip ? 'tooltip' : 'sr-only'} role={tip ? 'status' : undefined}>
          {reason}
        </span>
      )}
    </span>
  );
});
