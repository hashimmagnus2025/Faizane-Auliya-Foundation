import { ApiError } from "../utils/ApiError.js";

/**
 * Generic request-body validator factory. Returns 400 with per-field
 * messages on failure, never leaks which specific rule a password tripped
 * beyond "invalid" (the schemas themselves keep password messages generic).
 */
export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const fields = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join(".") || "_";
        if (!fields[key]) fields[key] = issue.message;
      }
      next(new ApiError(400, "Validation failed.", fields));
      return;
    }
    req.body = result.data;
    next();
  };
}
