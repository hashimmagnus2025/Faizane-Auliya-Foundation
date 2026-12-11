import { ApiError } from "../utils/ApiError.js";

/** Mounted after all routes — anything that reaches here is an unknown route. */
export function notFound(req, res, next) {
  next(new ApiError(404, "Route not found."));
}
