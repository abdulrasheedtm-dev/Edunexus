import React from "react";
import { C } from "../ui/token";
export function Pagination({ page, totalPages, total, pageSize, onChange }) {
  const tabs = [...new Set([1, totalPages, page, page - 1, page + 1])]
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  return (
    <div className="flex items-center justify-between mt-4 f-sans">
      <div className="text-xs" style={{ color: C.inkSoft }}>
        Showing {from}–{to} of {total}
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onChange(page - 1)}
          disabled={page === 1}
          className="f-mono text-xs px-2 py-1"
          style={{
            border: `1px solid ${C.line}`,
            color: page === 1 ? C.line : C.inkSoft,
            background: "transparent",
            cursor: page === 1 ? "not-allowed" : "pointer",
          }}
        >
          ‹ prev
        </button>
        {tabs.map((p, idx) => (
          <React.Fragment key={p}>
            {idx > 0 && tabs[idx - 1] !== p - 1 && (
              <span className="text-xs px-1" style={{ color: C.line }}>
                ···
              </span>
            )}
            <button
              onClick={() => onChange(p)}
              className="f-mono text-xs w-7 h-7"
              style={{
                border: `1px solid ${p === page ? C.brass : C.line}`,
                background: p === page ? C.ink : "transparent",
                color: p === page ? C.paper : C.inkSoft,
                cursor: "pointer",
              }}
            >
              {p}
            </button>
          </React.Fragment>
        ))}
        <button
          onClick={() => onChange(page + 1)}
          disabled={page === totalPages}
          className="f-mono text-xs px-2 py-1"
          style={{
            border: `1px solid ${C.line}`,
            color: page === totalPages ? C.line : C.inkSoft,
            background: "transparent",
            cursor: page === totalPages ? "not-allowed" : "pointer",
          }}
        >
          next ›
        </button>
      </div>
    </div>
  );
}
