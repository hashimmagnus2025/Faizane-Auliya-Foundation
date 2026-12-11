/** Express 4 doesn't catch rejected promises from async route handlers on
 * its own — this wraps a handler so a thrown/rejected error reaches the
 * centralized errorHandler via next(), instead of crashing the process. */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
