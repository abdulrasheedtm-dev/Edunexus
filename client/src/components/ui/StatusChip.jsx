import { statusStyles, C } from "../ui/token";
export function StatusChip({ status }) {
  const s = statusStyles[status] || { color: C.inkSoft, bg: "#E8E9E3" };
  return (
    <span
      className="f-sans text-xs px-2 py-0.5 capitalize"
      style={{ color: s.color, background: s.bg, borderRadius: 2 }}
    >
      {status?.replace(/_/g, " ")}
    </span>
  );
}
