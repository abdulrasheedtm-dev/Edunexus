import { C } from "../ui/token";
export function LoadingSkeleton({ columns = "1fr 1fr 1fr 1fr", rows = 5 }) {
  const colCount = columns.split(" ").length;
  return (
    <>
      <style>{`
        @keyframes shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        .shimmer {
          background: linear-gradient(90deg, ${C.paperDeep} 0%, ${C.lineSoft} 50%, ${C.paperDeep} 100%);
          background-size: 200% 100%;
          animation: shimmer 1.4s infinite;
        }
      `}</style>
      <div style={{ border: `1px solid ${C.line}` }}>
        <div
          className="grid px-4 py-2 gap-4"
          style={{
            gridTemplateColumns: columns,
            background: C.paperDeep,
            borderBottom: `1px solid ${C.line}`,
          }}
        >
          {Array.from({ length: colCount }).map((_, i) => (
            <div key={i} className="shimmer h-2.5" style={{ width: "40%" }} />
          ))}
        </div>
        {Array.from({ length: rows }).map((_, r) => (
          <div
            key={r}
            className="grid px-4 py-3 gap-4 items-center"
            style={{
              gridTemplateColumns: columns,
              borderBottom: r < rows - 1 ? `1px solid ${C.line}` : "none",
            }}
          >
            {Array.from({ length: colCount }).map((_, i) => (
              <div
                key={i}
                className="shimmer h-3"
                style={{ width: i === 0 ? "70%" : "55%" }}
              />
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
