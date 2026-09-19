import { C } from "./tokens";
export function Input({
  label,
  placeholder,
  value,
  onChange,
  type = "text",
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
      <input
        type={type}
        placeholder={placeholder}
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
          opacity: disabled ? 0.5 : 1,
        }}
      />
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
