import { useState } from "react";
import { C } from "../ui/token";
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
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword && showPassword ? "text" : type;
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="f-sans text-xs" style={{ color: C.inkSoft }}>
          {label}
        </label>
      )}
      <div
        className="flex items-center"
        style={{
          borderBottom: error
            ? `1.5px solid ${C.oxblood}`
            : `1px solid ${C.line}`,
        }}
      >
        <input
          type={resolvedType}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className="f-sans flex-1"
          style={{
            background: "transparent",
            border: "none",
            padding: "8px 2px",
            fontSize: 14,
            outline: "none",
            color: C.ink,
            opacity: disabled ? 0.5 : 1,
          }}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "0 4px",
              color: C.inkSoft,
              fontSize: 11,
              fontFamily: "IBM Plex Sans, system-ui, sans-serif",
              opacity: 0.7,
              flexShrink: 0,
            }}
            tabIndex={-1} // don't interrupt tab flow between fields
          >
            {showPassword ? "hide" : "show"}
          </button>
        )}
      </div>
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
