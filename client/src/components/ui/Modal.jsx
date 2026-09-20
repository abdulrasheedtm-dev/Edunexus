import { C } from "../ui/token";
export function Modal({ open, title, onClose, children, width = 480 }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ background: "rgba(22,35,59,0.55)" }}
      onClick={onClose}
    >
      <div
        style={{
          background: C.paper,
          width,
          maxWidth: "95vw",
          maxHeight: "90vh",
          overflowY: "auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{
            borderBottom: `3px solid ${C.brass}`,
            background: C.ink,
            color: C.paper,
          }}
        >
          <h3 className="f-serif text-lg">{title}</h3>
          <button
            onClick={onClose}
            style={{
              color: C.paper,
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: 20,
              opacity: 0.6,
            }}
          >
            ×
          </button>
        </div>
        {/* Body */}
        <div className="px-5 py-5">{children}</div>
      </div>
    </div>
  );
}
