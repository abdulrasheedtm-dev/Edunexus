import { C } from "../ui/token";
import { Button } from "./Button";
const errorMessages = {
  InvalidRequest: {
    title: "Invalid request",
    desc: "The request was malformed. Please check your input.",
  },
  BadRequest: {
    title: "Bad request",
    desc: "This action violates a business rule. Please review and try again.",
  },
  InvalidAuthentication: {
    title: "Invalid credentials",
    desc: "Your email or password is incorrect.",
  },
  Unauthorized: {
    title: "Session expired",
    desc: "Your session is no longer valid. Please sign in again.",
  },
  Forbidden: {
    title: "Access denied",
    desc: "You don't have permission to perform this action.",
  },
  Conflict: {
    title: "Conflict",
    desc: "This record conflicts with an existing one.",
  },
  ResourceUnavailable: {
    title: "Not found",
    desc: "This record doesn't exist or has been made unavailable.",
  },
  ServiceUnavailable: {
    title: "Service unavailable",
    desc: "A backend service is down. Please try again in a moment.",
  },
  default: {
    title: "Something went wrong",
    desc: "An unexpected error occurred. Try refreshing the page.",
  },
};

export function ErrorState({ errorType, onRetry }) {
  const e = errorMessages[errorType] || errorMessages.default;
  return (
    <div
      className="flex flex-col items-center justify-center py-16 px-4 text-center"
      style={{
        border: `1px solid ${C.oxblood}`,
        borderTop: `3px solid ${C.oxblood}`,
        background: "#F9F4F4",
      }}
    >
      <div className="f-serif text-lg mb-2" style={{ color: C.oxblood }}>
        {e.title}
      </div>
      <div
        className="f-sans text-sm mb-5 max-w-xs"
        style={{ color: C.inkSoft }}
      >
        {e.desc}
      </div>
      {onRetry && (
        <Button variant="danger" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
