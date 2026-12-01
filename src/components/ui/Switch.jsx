// Recreated by hand from 21st.dev "Switch" by shadcn (https://21st.dev/shadcn/switch). Original licence: MIT.
// VC-10 look; Radix replaced with a native button role="switch" (MI-23).
export function Switch({ checked, onChange, label, showLabel = true }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className="switch"
      onClick={() => onChange(!checked)}
    >
      <span className="switch-track" aria-hidden="true">
        <span className="switch-thumb" />
      </span>
      {showLabel && <span className="switch-label" aria-hidden="true">{label}</span>}
    </button>
  );
}
