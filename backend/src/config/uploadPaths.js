import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** backend/uploads — one level above src/config/. Never committed (see .gitignore). */
export const UPLOADS_ROOT = path.join(__dirname, "..", "..", "uploads");

export const UPLOAD_MODULES = ["team", "gallery", "activities", "pages", "testimonials", "schemes"];

export function moduleDir(moduleName) {
  if (!UPLOAD_MODULES.includes(moduleName)) {
    throw new Error(`Unknown upload module: ${moduleName}`);
  }
  return path.join(UPLOADS_ROOT, moduleName);
}

/** Creates uploads/<module> for every known module. Safe to call repeatedly. */
export function ensureUploadDirs() {
  for (const moduleName of UPLOAD_MODULES) {
    fs.mkdirSync(moduleDir(moduleName), { recursive: true });
  }
}
