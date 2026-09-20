import { C } from "../ui/token";
export function Button({
  children,
  variant = "primary",
  size = "md",
  onClick,
  disabled = false,
  type = "button",
}) {
  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-5 py-2.5 text-sm",
  };
  const variants = {
    primary: {
      background: C.ink,
      color: C.paper,
      border: `1px solid ${C.ink}`,
    },
    secondary: {
      background: "transparent",
      color: C.ink,
      border: `1px solid ${C.line}`,
    },
    ghost: {
      background: "transparent",
      color: C.inkSoft,
      border: "1px solid transparent",
    },
    danger: {
      background: "transparent",
      color: C.oxblood,
      border: `1px solid ${C.oxblood}`,
    },
    brass: {
      background: C.brass,
      color: C.paper,
      border: `1px solid ${C.brass}`,
    },
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`f-sans font-medium ${sizes[size]}`}
      style={{
        ...variants[variant],
        opacity: disabled ? 0.45 : 1,
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {children}
    </button>
  );
}
