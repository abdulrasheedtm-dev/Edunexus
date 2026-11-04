import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { removeToast, selectToasts } from "../../../store/slices/toastSlice";
import { C } from "./token";

const TYPE_STYLES = {
  info: { border: C.brass, bg: C.paperDeep, text: C.ink },
  success: { border: C.green, bg: "#EAF3EE", text: C.green },
  error: { border: C.oxblood, bg: "#F5EAEA", text: C.oxblood },
  notice: { border: C.amber, bg: "#FDF3E7", text: C.amber },
};

function Toast({ toast }) {
  const dispatch = useDispatch();
  const style = TYPE_STYLES[toast.type] || TYPE_STYLES.info;

  useEffect(() => {
    const t = setTimeout(() => dispatch(removeToast(toast.id)), 5000);
    return () => clearTimeout(t);
  }, [toast.id, dispatch]);

  return (
    <div
      className="f-sans"
      style={{
        background: style.bg,
        border: `1px solid ${style.border}44`,
        borderLeft: `3px solid ${style.border}`,
        padding: "12px 14px",
        minWidth: 260,
        maxWidth: 340,
        boxShadow: "0 2px 8px rgba(22,35,59,0.12)",
        animation: "toastSlideIn 280ms ease-out",
        position: "relative",
      }}
    >
      <style>{`
        @keyframes toastSlideIn {
          from { opacity: 0; transform: translateX(12px); }
          to   { opacity: 1; transform: translateX(0);    }
        }
      `}</style>

      <div className="flex items-start justify-between gap-3">
        <div>
          {toast.title && (
            <div
              className="text-xs font-semibold mb-0.5"
              style={{ color: style.text }}
            >
              {toast.title}
            </div>
          )}
          <div
            className="text-xs"
            style={{ color: C.inkSoft, lineHeight: 1.5 }}
          >
            {toast.message}
          </div>
        </div>
        <button
          onClick={() => dispatch(removeToast(toast.id))}
          style={{
            color: C.inkSoft,
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: 16,
            lineHeight: 1,
            flexShrink: 0,
          }}
        >
          ×
        </button>
      </div>
    </div>
  );
}

export function ToastContainer() {
  const toasts = useSelector(selectToasts);
  if (toasts.length === 0) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 100,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        pointerEvents: "none",
      }}
    >
      {toasts.map((t) => (
        <div key={t.id} style={{ pointerEvents: "auto" }}>
          <Toast toast={t} />
        </div>
      ))}
    </div>
  );
}
