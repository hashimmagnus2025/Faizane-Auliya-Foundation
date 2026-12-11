export function isSameOriginRequest(origin: string | null, expectedOrigin: string): boolean {
  return origin === expectedOrigin;
}
