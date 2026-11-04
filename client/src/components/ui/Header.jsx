import { C } from "../ui/token";
export function Header({
  institutionName = "EduNexus",
  userName,
  userRole,
  live = false,
  onLogout,
  onLogoutAll,
}) {
  return (
    <div
      className="w-full flex items-center justify-between px-6 py-3 shrink-0"
      style={{
        background: C.ink,
        color: C.paper,
        borderBottom: `3px solid ${C.brass}`,
      }}
    >
      <div className="flex items-center gap-3">
        <div
          className="w-9 h-9 flex items-center justify-center f-serif text-lg"
          style={{ border: `1.5px solid ${C.brass}`, color: C.brass }}
        >
          E
        </div>
        <div>
          <div className="f-serif text-base leading-tight">
            {institutionName}
          </div>
          <div
            className="f-sans text-xs leading-tight"
            style={{ opacity: 0.6 }}
          >
            EduNexus
          </div>
        </div>
      </div>
      <div className="flex items-center gap-4">
        {live && (
          <div className="flex items-center gap-2">
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{
                background: C.green,
                boxShadow: `0 0 0 0 rgba(47,111,78,.45)`,
                animation: "pulse 2.2s infinite",
              }}
            />
            <span className="f-mono text-xs" style={{ opacity: 0.7 }}>
              Live
            </span>
          </div>
        )}
        <div
          className="pl-4 flex items-center gap-3"
          style={{ borderLeft: `1px solid ${C.inkSoft}` }}
        >
          <div className="text-right">
            <div className="f-sans text-xs">{userName}</div>
            <div className="f-mono text-xs capitalize" style={{ opacity: 0.6 }}>
              {userRole}
            </div>
          </div>
          {onLogout && (
            <button
              onClick={onLogout}
              className="f-sans text-xs px-2 py-1"
              style={{
                border: `1px solid ${C.inkSoft}`,
                color: C.paper,
                background: "none",
                cursor: "pointer",
              }}
            >
              Sign out
            </button>
          )}
          {onLogoutAll && (
            <button
              onClick={onLogoutAll}
              className="f-sans text-xs px-2 py-1"
              style={{
                border: `1px solid ${C.oxblood}`,
                color: "#F5EAEA",
                background: "none",
                cursor: "pointer",
              }}
              title="Sign out from all devices"
            >
              All devices
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
