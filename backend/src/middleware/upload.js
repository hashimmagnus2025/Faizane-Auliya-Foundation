import multer from "multer";
import crypto from "node:crypto";
import path from "node:path";
import { moduleDir, UPLOAD_MODULES } from "../config/uploadPaths.js";
import { ApiError } from "../utils/ApiError.js";

const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Shallow first screen only — extension and the client-declared MIME type
 * are both spoofable (a renamed .exe can claim "image/jpeg"). This just
 * rejects obviously-wrong uploads fast, before anything touches disk. The
 * real gate is the post-write content-sniffing + decode check in
 * services/upload.service.js (file-type + sharp), which nothing here can
 * substitute for.
 */
function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();

  if (ext === ".svg" || file.mimetype === "image/svg+xml") {
    cb(new ApiError(400, "SVG files are not allowed."));
    return;
  }

  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    cb(new ApiError(400, "Only JPG, JPEG, PNG and WebP files are allowed."));
    return;
  }

  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(new ApiError(400, "Only JPG, JPEG, PNG and WebP files are allowed."));
    return;
  }

  cb(null, true);
}

/**
 * One Multer instance per module, so each upload is written straight into
 * its correct subfolder (team/gallery/activities/pages) — never a shared
 * temp directory an attacker could target. Filenames are always a fresh
 * random UUID; the client's original filename is never used for anything
 * beyond the fileFilter's extension pre-check above.
 */
function buildUploader(moduleName) {
  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, moduleDir(moduleName)),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  });

  return multer({
    storage,
    fileFilter,
    limits: { fileSize: MAX_FILE_SIZE_BYTES, files: 1 },
  }).single("image");
}

const uploaders = Object.fromEntries(UPLOAD_MODULES.map((m) => [m, buildUploader(m)]));

/** Express middleware: validates :module against the allow-list, then runs
 * that module's Multer instance. Multer's own errors (file too large, etc.)
 * are normalized into the same ApiError/errorHandler flow as everything
 * else — see middleware/errorHandler.js's MulterError handling. */
export function uploadImage(req, res, next) {
  const { module: moduleName } = req.params;
  const uploader = uploaders[moduleName];

  if (!uploader) {
    next(new ApiError(400, "Unknown upload module."));
    return;
  }

  uploader(req, res, (err) => {
    if (err) {
      // When Multer rejects mid-stream (e.g. LIMIT_FILE_SIZE), the client
      // may still be sending the rest of a large body. Without draining it,
      // the connection can deadlock: the client blocks writing (TCP
      // backpressure) while the server has stopped reading, and neither
      // side ever sees the other finish. Resuming the stream discards the
      // remaining bytes so the response can actually complete.
      req.resume();
      next(err);
      return;
    }
    next();
  });
}

export { MAX_FILE_SIZE_BYTES };
