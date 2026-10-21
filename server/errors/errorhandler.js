const SENSITIVEFIELDS = ["password", "newPassword", "confirmPassword"];
const sanitizeErrors = (details) => {
  if (!Array.isArray(details)) {
    return details;
  }
  return details.map((items) => {
    if (items && SENSITIVEFIELDS.includes(items.path)) {
      const { value, ...rest } = items;
      return { ...rest, value: "[REDACTED]" };
    }
    return items;
  });
};
const errorhandler = (err, req, res, next) => {
  console.log("Error Occured");
  console.error(err.stack);
  const status = err.statusCode || 500;
  if (status >= 500) {
    console.error(
      `[SERVER ERROR] ${req.method} ${req.originalUrl}:`,
      err.stack || err,
    );
  }
  const isOperational = Boolean(err.statusCode && err.statusCode < 500);
  const clientInfo = isOperational
    ? err.message || "Request failed"
    : "Internal server error";
  const responsepayload = {
    error: true,
    message: clientInfo,
  };
  if (err.error && err.error.length > 0) {
    responsepayload.details = sanitizeErrors(err.error);
  }
  res.status(status).json(responsepayload);
};
module.exports = errorhandler;
