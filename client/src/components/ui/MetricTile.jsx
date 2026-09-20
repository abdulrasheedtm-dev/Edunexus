import { C } from "../ui/token";
import { Bracket } from "../ui/Bracket";
export function MetricTile({ label, value, unit, tone = C.ink, mono = true }) {
  return (
    <div
      className="relative p-4"
      style={{ background: "#F6F5F0", border: `1px solid ${C.line}` }}
    >
      <Bracket color={tone} />
      <div className="f-sans text-xs mb-2" style={{ color: C.inkSoft }}>
        {label}
      </div>
      <div
        className={`text-2xl ${mono ? "f-mono" : "f-serif"}`}
        style={{ color: tone }}
      >
        {value}
        {unit && (
          <span className="text-xs ml-1 f-sans" style={{ color: C.inkSoft }}>
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}
