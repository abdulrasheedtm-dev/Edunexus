import { C } from "../ui/token";
export function LedgerTable({
  columns,
  rows,
  emptyMessage = "No records found",
}) {
  const gridTemplate = columns.map((c) => c.width || "1fr").join(" ");
  return (
    <div style={{ border: `1px solid ${C.line}` }}>
      <div
        className="grid f-sans text-xs px-4 py-2"
        style={{
          gridTemplateColumns: gridTemplate,
          background: C.paperDeep,
          color: C.inkSoft,
          borderBottom: `1px solid ${C.line}`,
        }}
      >
        {columns.map((c) => (
          <div key={c.key}>{c.label}</div>
        ))}
      </div>
      {rows.length === 0 ? (
        <div
          className="px-4 py-10 text-center f-sans text-sm"
          style={{ color: C.inkSoft }}
        >
          {emptyMessage}
        </div>
      ) : (
        rows.map((row, i) => (
          <div
            key={row.id || i}
            className="grid px-4 py-3 f-sans text-sm items-center"
            style={{
              gridTemplateColumns: gridTemplate,
              borderBottom:
                i < rows.length - 1 ? `1px solid ${C.line}` : "none",
            }}
          >
            {columns.map((c) => (
              <div key={c.key}>
                {c.render ? c.render(row[c.key], row) : row[c.key]}
              </div>
            ))}
          </div>
        ))
      )}
    </div>
  );
}
