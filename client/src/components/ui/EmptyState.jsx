import { C } from "../ui/token";
import { Button } from "./Button";
export function EmptyState({ title, description, action, onAction }) {
  return (
    <div
      className="flex flex-col items-center justify-center py-16 px-4 text-center"
      style={{ border: `1px solid ${C.line}`, background: "#F6F5F0" }}
    >
      <div className="f-serif text-lg mb-2" style={{ color: C.ink }}>
        {title}
      </div>
      {description && (
        <div
          className="f-sans text-sm mb-5 max-w-xs"
          style={{ color: C.inkSoft }}
        >
          {description}
        </div>
      )}
      {action && onAction && (
        <Button variant="primary" onClick={onAction}>
          {action}
        </Button>
      )}
    </div>
  );
}
