import { C } from "../ui/token";
export function FormSection({ title, children }) {
  return (
    <div className="mb-5">
      {title && (
        <div
          className="f-sans text-xs mb-3 pb-1"
          style={{ color: C.inkSoft, borderBottom: `1px solid ${C.line}` }}
        >
          {title}
        </div>
      )}
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  );
}
