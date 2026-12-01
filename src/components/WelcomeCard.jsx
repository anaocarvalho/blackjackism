// MI-21 welcome card: non-modal, first visit only; doesn't steal focus.
import { GlassButton } from './ui/GlassButton.jsx';

export function WelcomeCard({ onRules, onDismiss }) {
  return (
    <section className="welcome glass-strong" role="region" aria-label="Welcome">
      <h2>Welcome to Blackjackism</h2>
      <p>Get as close to 21 as you can without going over. Beat the dealer. Play money only.</p>
      <div className="row">
        <GlassButton variant="primary" onClick={onRules}>Show me the rules</GlassButton>
        <GlassButton variant="ghost" onClick={onDismiss}>I know how to play</GlassButton>
      </div>
    </section>
  );
}
