export function statusToErrorType(status) {
  if (status >= 500) return "ServiceUnavailable";
  switch (status) {
    case 400:
    case 422:
      return "BadRequest";
    case 401:
      return "Unauthorized";
    case 403:
      return "Forbidden";
    case 404:
      return "ResourceUnavailable";
    case 409:
      return "Conflict";
    case 429:
      return "RateLimited";
    default:
      return "default";
  }
}

export function toRejection(err) {
  const status = err?.status ?? null;
  return {
    status,
    errorType: status
      ? statusToErrorType(status)
      : err?.errorType === "timeout"
        ? "Timeout"
        : err?.errorType || "default",
    message: err?.message || "An unexpected error occurred",
    details: err?.details,
  };
}
export const ERROR_COPY = {
  BadRequest: "Some of the details are invalid. Check the form and try again.",
  Unauthorized: "Your session has expired. Please sign in again.",
  Forbidden: "You do not have permission to do this.",
  ResourceUnavailable: "This record no longer exists or is unavailable.",
  Conflict: "This conflicts with an existing record.",
  RateLimited: "Too many requests. Please wait a moment and try again.",
  ServiceUnavailable:
    "The service is unavailable right now. Please try again later.",
  Timeout: "The request timed out. Please try again.",
  default: "Something went wrong. Please try again.",
};

export function describeError(rejection, overrides = {}) {
  const type = rejection?.errorType || "default";
  if (overrides[type]) return overrides[type];

  if (
    type === "BadRequest" &&
    Array.isArray(rejection.details) &&
    rejection.details.length
  ) {
    const msgs = rejection.details
      .slice(0, 3)
      .map((d) => d?.msg)
      .filter(Boolean);
    if (msgs.length) return msgs.join(" · ");
  }
  if (
    ["BadRequest", "Forbidden", "ResourceUnavailable", "Conflict"].includes(
      type,
    )
  ) {
    const m = rejection?.message;
    if (m && m !== "An error occurred") return m;
  }
  return ERROR_COPY[type] || ERROR_COPY.default;
}
