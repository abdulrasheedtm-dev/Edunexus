import { C } from "../ui/token";
export function Bracket({ color = C.brass, size = 10 }) {
  const base = { position: "absolute", width: size, height: size };
  return (
    <>
      <span
        style={{
          ...base,
          top: 0,
          left: 0,
          borderTop: `2px solid ${color}`,
          borderLeft: `2px solid ${color}`,
        }}
      />
      <span
        style={{
          ...base,
          bottom: 0,
          right: 0,
          borderBottom: `2px solid ${color}`,
          borderRight: `2px solid ${color}`,
        }}
      />
    </>
  );
}
