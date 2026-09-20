import { C } from "../ui/token";
export function Select({
  label,
  value,
  onChange,
  options = [],
  hint,
  error,
  disabled = false,
}) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="f-sans text-xs" style={{ color: C.inkSoft }}>
          {label}
        </label>
      )}
      <select
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="f-sans"
        style={{
          width: "100%",
          background: "transparent",
          border: "none",
          borderBottom: error
            ? `1.5px solid ${C.oxblood}`
            : `1px solid ${C.line}`,
          padding: "8px 2px",
          fontSize: 14,
          outline: "none",
          color: C.ink,
          cursor: "pointer",
          appearance: "none",
          opacity: disabled ? 0.5 : 1,
        }}
      >
        <option value="">Select…</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hint && !error && (
        <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
          {hint}
        </span>
      )}
      {error && (
        <span className="f-sans text-xs" style={{ color: C.oxblood }}>
          {error}
        </span>
      )}
    </div>
  );
}
