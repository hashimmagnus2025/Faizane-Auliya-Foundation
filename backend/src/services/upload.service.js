import fs from "node:fs/promises";
import path from "node:path";
import { fileTypeFromFile } from "file-type";
import sharp from "sharp";
import { put, del } from "@vercel/blob";
import { UPLOADS_ROOT, moduleDir } from "../config/uploadPaths.js";
import { ApiError } from "../utils/ApiError.js";

// On Vercel, the project filesystem is read-only and anything written to
// the one writable path (/tmp) is wiped between invocations/deploys — so
// locally-stored uploads never survive. Vercel Blob Storage is used there
// instead, purely additively: local/non-Vercel environments never import
// or touch this path, so dev behavior (disk writes under backend/uploads)
// is completely unchanged.
const useBlobStorage = Boolean(process.env.VERCEL);

const ALLOWED_MIME_TO_EXT = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const MIN_DIMENSION_PX = 20;
const MAX_DIMENSION_PX = 8000;

/** Deletes a file written by a failed/rejected upload attempt. Swallows
 * ENOENT (already gone) but logs anything else — never lets a cleanup
 * failure mask the original validation error. */
async function deleteTempFile(filePath) {
  try {
    await fs.unlink(filePath);
  } catch (err) {
    if (err.code !== "ENOENT") {
      console.error("Failed to clean up a rejected upload file:", err.code);
    }
  }
}

/**
 * The real validation gate — runs AFTER Multer has already written the file
 * (Multer's own fileFilter can only see client-supplied, spoofable
 * extension/MIME values). This:
 *   1. Sniffs the actual file signature (magic bytes) — rejects anything
 *      whose real content isn't one of our three allowed image types,
 *      regardless of what extension/MIME type the upload claimed.
 *   2. Fully decodes and re-encodes the image via sharp — a corrupted or
 *      truncated file fails here (sharp can't produce output from data it
 *      can't decode), and re-encoding strips any embedded metadata/payload
 *      the original file carried (EXIF, polyglot tricks, etc.).
 *   3. Validates pixel dimensions are within a sane range.
 *   4. Renames the file to match its REAL detected type, in case the
 *      client's claimed extension didn't match (e.g. a .png that's
 *      actually a JPEG) — the served URL always reflects real content.
 *
 * On any failure, the uploaded file is deleted before throwing — a
 * rejected upload never lingers on disk.
 */
export async function validateAndSanitizeImage(uploadedPath, moduleName) {
  const detected = await fileTypeFromFile(uploadedPath).catch((err) => {
    console.error("fileTypeFromFile failed:", err?.code, err?.message);
    return undefined;
  });

  if (!detected || !ALLOWED_MIME_TO_EXT[detected.mime]) {
    console.error("Image validation rejected upload:", { detected, uploadedPath });
    await deleteTempFile(uploadedPath);
    throw new ApiError(400, "The uploaded file is not a valid JPG, PNG or WebP image.");
  }

  let metadata;
  try {
    metadata = await sharp(uploadedPath).metadata();
  } catch {
    await deleteTempFile(uploadedPath);
    throw new ApiError(400, "The uploaded image could not be read — it may be corrupted.");
  }

  const { width, height } = metadata;
  if (!width || !height || width < MIN_DIMENSION_PX || height < MIN_DIMENSION_PX) {
    await deleteTempFile(uploadedPath);
    throw new ApiError(400, `Image is too small — minimum ${MIN_DIMENSION_PX}x${MIN_DIMENSION_PX}px.`);
  }
  if (width > MAX_DIMENSION_PX || height > MAX_DIMENSION_PX) {
    await deleteTempFile(uploadedPath);
    throw new ApiError(400, `Image is too large — maximum ${MAX_DIMENSION_PX}x${MAX_DIMENSION_PX}px.`);
  }

  const correctExt = ALLOWED_MIME_TO_EXT[detected.mime];
  const dir = path.dirname(uploadedPath);
  const base = path.basename(uploadedPath, path.extname(uploadedPath));
  const sanitizedPath = path.join(dir, `${base}${correctExt}`);
  const reencodeTarget = `${sanitizedPath}.tmp`;

  try {
    const pipeline = sharp(uploadedPath).rotate(); // auto-orients, then strips EXIF on output
    if (detected.mime === "image/jpeg") await pipeline.jpeg({ quality: 90 }).toFile(reencodeTarget);
    else if (detected.mime === "image/png") await pipeline.png({ compressionLevel: 8 }).toFile(reencodeTarget);
    else await pipeline.webp({ quality: 90 }).toFile(reencodeTarget);
  } catch {
    await deleteTempFile(uploadedPath);
    await deleteTempFile(reencodeTarget);
    throw new ApiError(400, "The uploaded image could not be processed — it may be corrupted.");
  }

  // Swap the sanitized file into place. If the real extension differs from
  // what Multer guessed, the original (wrong-extension) file is removed.
  await fs.rename(reencodeTarget, sanitizedPath);
  if (sanitizedPath !== uploadedPath) {
    await deleteTempFile(uploadedPath);
  }

  const filename = path.basename(sanitizedPath);
  const stats = await fs.stat(sanitizedPath);

  // The sanitized file above was written under /tmp (see UPLOADS_ROOT in
  // config/uploadPaths.js) — that survives only for the rest of THIS
  // invocation, so it's uploaded to Blob storage (which persists) right
  // here, then removed from /tmp since nothing else needs it after this.
  let blobUrl = null;
  if (useBlobStorage) {
    const fileBuffer = await fs.readFile(sanitizedPath);
    const blob = await put(`${moduleName}/${filename}`, fileBuffer, {
      access: "public",
      contentType: detected.mime,
    });
    blobUrl = blob.url;
    await deleteTempFile(sanitizedPath);
  }

  return {
    filename,
    mimetype: detected.mime,
    width,
    height,
    size: stats.size,
    blobUrl,
  };
}

export function buildUploadUrl(moduleName, filename, blobUrl) {
  if (blobUrl) return blobUrl;
  return `/uploads/${moduleName}/${filename}`;
}

/**
 * Path-traversal-safe primitive: resolves the target path and refuses to
 * delete anything outside UPLOADS_ROOT, regardless of what `filename`
 * contains (e.g. "../../.env"). Does NOT check whether any database record
 * still references this file — that check belongs at the call site, once
 * the relevant content models exist (Phase 3 Step 3), since only the
 * caller knows which collection "owns" a given module's files.
 */
export async function deleteFileSafely(moduleName, filename) {
  const dir = moduleDir(moduleName); // throws on an unknown module — same guard as uploads

  if (useBlobStorage) {
    try {
      await del(`${moduleName}/${filename}`);
      return true;
    } catch (err) {
      if (err?.message?.includes("not found")) return false;
      throw err;
    }
  }

  const resolved = path.resolve(dir, filename);

  if (!resolved.startsWith(path.resolve(UPLOADS_ROOT) + path.sep)) {
    throw new ApiError(400, "Invalid file path.");
  }

  try {
    await fs.unlink(resolved);
    return true;
  } catch (err) {
    if (err.code === "ENOENT") return false;
    throw err;
  }
}
