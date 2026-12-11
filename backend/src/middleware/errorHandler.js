import { env } from "../config/env.js";

/**
 * Centralized error handler — the single place every error in the app ends
 * up. Must never leak stack traces, file paths, or request bodies in
 * production responses; diagnostic detail goes to the server log only, and
 * even there, never includes secrets (env values, connection strings).
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // express.json() throws a SyntaxError (with .status/.statusCode 400 and
  // .type "entity.parse.failed") for malformed request bodies.
  const isMalformedJson = err instanceof SyntaxError && err.status === 400 && "body" in err;
  const isMulterError = err.name === "MulterError";

  const statusCode = isMalformedJson || isMulterError
    ? 400
    : err.isApiError
      ? err.statusCode
      : err.statusCode && Number.isInteger(err.statusCode)
        ? err.statusCode
        : 500;

  const code = isMalformedJson
    ? "MALFORMED_JSON"
    : isMulterError
      ? "UPLOAD_ERROR"
      : err.isApiError
        ? err.name === "ApiError"
          ? deriveErrorCode(statusCode)
          : err.name
        : "INTERNAL_SERVER_ERROR";

  const message = isMalformedJson
    ? "Request body is not valid JSON."
    : isMulterError
      ? multerErrorMessage(err)
      : statusCode === 500
        ? "Something went wrong. Please try again later."
        : err.message;

  // Safe server-side diagnostic log: method/path/status, never the body,
  // headers, or env values, and only the stack when not in production.
  console.error(`[${req.method} ${req.path}] ${statusCode} ${code}`);
  if (env.NODE_ENV !== "production" && !isMalformedJson && statusCode === 500) {
    console.error(err.stack);
  }

  const body = {
    success: false,
    error: { code, message },
  };

  if (err.details) {
    body.error.details = err.details;
  }

  res.status(statusCode).json(body);
}

function multerErrorMessage(err) {
  if (err.code === "LIMIT_FILE_SIZE") return "Image exceeds the 5 MB size limit.";
  if (err.code === "LIMIT_UNEXPECTED_FILE") return "Unexpected file field — expected a single image.";
  return "Upload failed.";
}

function deriveErrorCode(statusCode) {
  const map = {
    400: "BAD_REQUEST",
    401: "UNAUTHORIZED",
    403: "FORBIDDEN",
    404: "NOT_FOUND",
    409: "CONFLICT",
    429: "RATE_LIMITED",
  };
  return map[statusCode] ?? "ERROR";
}
