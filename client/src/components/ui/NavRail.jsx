import { C } from "../ui/token";
export function NavRail({
  navItems,
  active,
  onChange,
  userName,
  userRole,
  institutionalId,
}) {
  return (
    <aside
      className="flex flex-col p-5 shrink-0"
      style={{
        width: 220,
        borderRight: `1px solid ${C.line}`,
        minHeight: "100%",
      }}
    >
      <div className="p-4 mb-5" style={{ background: C.ink, color: C.paper }}>
        <div className="f-mono text-xs mb-1" style={{ opacity: 0.5 }}>
          ID
        </div>
        <div className="f-mono text-xs mb-1" style={{ color: "#D9C48C" }}>
          {institutionalId}
        </div>
        <div className="f-serif text-base leading-tight">{userName}</div>
        <div
          className="f-sans text-xs capitalize mt-0.5"
          style={{ opacity: 0.6 }}
        >
          {userRole}
        </div>
        <div className="h-px w-full mt-3" style={{ background: C.brass }} />
      </div>

      {/* Nav items */}
      <nav className="flex flex-col gap-0.5">
        {navItems.map((item) => (
          <button
            key={item.key}
            onClick={() => onChange(item.key)}
            className="f-sans text-sm text-left px-3 py-2"
            style={{
              borderLeft:
                active === item.key
                  ? `3px solid ${C.brass}`
                  : "3px solid transparent",
              background: active === item.key ? C.paperDeep : "transparent",
              fontWeight: active === item.key ? 600 : 400,
              color: C.ink,
              cursor: "pointer",
              border: "none",
              borderLeft:
                active === item.key
                  ? `3px solid ${C.brass}`
                  : "3px solid transparent",
            }}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
