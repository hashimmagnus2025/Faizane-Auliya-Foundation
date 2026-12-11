/** A thrown error carrying an intentional HTTP status, safe to surface to the client as-is. */
export class ApiError extends Error {
  constructor(statusCode, message, details = undefined) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.details = details;
    this.isApiError = true;
  }
}
