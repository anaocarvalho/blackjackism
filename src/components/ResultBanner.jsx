// Result banner (style guide §5, MI-13..16). IC-4 Reveal: spring for win/blackjack, calm otherwise.
import { cn } from './ui/cn.js';
import { ShinyText } from './ui/ShinyText.jsx';

const ICON = { win: '✓', blackjack: '★', lose: '✕', bust: '✕', push: '=' };

export function ResultBanner({ summary }) {
  if (!summary) return null;
  const { kind, headline, amount } = summary;
  const spring = kind === 'win' || kind === 'blackjack';
  return (
    <div className={cn('banner glass-overlay', kind, spring ? 'reveal-spring' : 'reveal-calm')} aria-hidden="true">
      <span className={cn('banner-icon', kind)}>{ICON[kind]}</span>
      <span className="banner-text">
        <span className="banner-headline">{kind === 'blackjack' ? <ShinyText>{headline}</ShinyText> : headline}</span>
        <span className="banner-amount">{amount}</span>
      </span>
    </div>
  );
}
