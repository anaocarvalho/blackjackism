// Recreated by hand from React Bits "Shiny Text" (https://reactbits.dev/text-animations/shiny-text). Original licence: MIT + Commons Clause.
// VC-4: static sheen only (no sweep animation, per Lumi's performance budget).
export function ShinyText({ children, className = '' }) {
  return <span className={`shiny-text ${className}`}>{children}</span>;
}
