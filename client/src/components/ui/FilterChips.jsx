import { C } from "../ui/token";
export function FilterChips({ options, active, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className="f-sans text-xs px-3 py-1.5"
          style={{
            border: `1px solid ${active === o.value ? C.brass : C.line}`,
            color: active === o.value ? C.brass : C.inkSoft,
            background: active === o.value ? `${C.brass}12` : "transparent",
            cursor: "pointer",
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
