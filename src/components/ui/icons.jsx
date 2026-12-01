// Inline SVG icons (no icon pack, per dependencies.md). 16px, 1.75px stroke.
const base = { viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: false };

export const PlusIcon = () => (<svg {...base}><path d="M8 3v10M3 8h10" /></svg>);
export const HandIcon = () => (<svg {...base}><path d="M5 8V3.5a1 1 0 0 1 2 0V7m0-4.5v-.5a1 1 0 0 1 2 0V7m0-4a1 1 0 0 1 2 0v4m0-2.5a1 1 0 0 1 2 0V10a4.5 4.5 0 0 1-4.5 4.5H8A4 4 0 0 1 4.6 12.6L2.8 9.8a1 1 0 0 1 1.6-1.2L5 9.5" /></svg>);
export const DoubleIcon = () => (<svg {...base}><path d="M2.5 5l4 6M6.5 5l-4 6M10 6.5a1.75 1.75 0 1 1 3.2 1L10 11h3.5" /></svg>);
export const SplitIcon = () => (<svg {...base}><path d="M2 5h10l-2.5-2.5M14 11H4l2.5 2.5" /></svg>);
export const WarnIcon = () => (<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M10 3l8 14H2z" /><path d="M10 8.5v3.5M10 14.5v.01" /></svg>);
export const ShoeIcon = () => (<svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" focusable="false"><rect x="1.5" y="3.5" width="7" height="9" rx="1.2" /><path d="M4 2.5V2a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-.5" /></svg>);
