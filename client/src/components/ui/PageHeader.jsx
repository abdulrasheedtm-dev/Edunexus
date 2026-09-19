import { C } from "./tokens";
export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between mb-5">
      <div>
        <h1 className="f-serif text-2xl mb-0.5" style={{ color: C.ink }}>
          {title}
        </h1>
        {subtitle && (
          <p className="f-sans text-xs" style={{ color: C.inkSoft }}>
            {subtitle}
          </p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
