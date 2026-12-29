const UPLOAD_MODULES = new Set(["team", "gallery", "activities", "pages", "testimonials", "schemes", "press-releases", "settings"]);
const UPLOAD_FILENAME = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|jpeg|png|webp)$/i;

export function isAllowedUploadModule(moduleName: string): boolean {
  return UPLOAD_MODULES.has(moduleName);
}

export function isSafeUploadFilename(filename: string): boolean {
  return UPLOAD_FILENAME.test(filename);
}
