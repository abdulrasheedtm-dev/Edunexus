import { roleColors } from "../ui/token";
export function RoleBadge({ role }) {
  const color = roleColors[role] || "#3A4F63";
  return (
    <span
      className="f-sans text-xs px-2 py-0.5 capitalize"
      style={{ color, border: `1px solid ${color}` }}
    >
      {role}
    </span>
  );
}
