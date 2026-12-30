import { validateAndSanitizeImage, buildUploadUrl, deleteFileSafely } from "../services/upload.service.js";
import { isImageReferenced } from "../services/imageReference.service.js";
import { ApiError } from "../utils/ApiError.js";

export async function uploadModuleImage(req, res, next) {
  const { module: moduleName } = req.params;

  if (!req.file) {
    next(new ApiError(400, "No image file was uploaded."));
    return;
  }

  try {
    const result = await validateAndSanitizeImage(req.file.path, moduleName);
    res.status(201).json({
      success: true,
      message: "Image uploaded successfully.",
      data: {
        url: buildUploadUrl(moduleName, result.filename, result.blobUrl),
        filename: result.filename,
        width: result.width,
        height: result.height,
        size: result.size,
        mimetype: result.mimetype,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Standalone delete — used for (a) cleaning up a freshly-uploaded file when
 * the subsequent record save fails, and (b) an admin explicitly removing an
 * image. Refuses with 409 if any database record still references the
 * file — this is the one place a "never delete a shared image" guarantee
 * has to hold for arbitrary, direct deletion requests (CRUD controllers
 * enforce the same rule internally for their own replace/delete flows).
 */
export async function deleteModuleImage(req, res, next) {
  const { module: moduleName, filename } = req.params;

  try {
    const referenced = await isImageReferenced(moduleName, filename);
    if (referenced) {
      next(new ApiError(409, "This image is still in use and cannot be deleted."));
      return;
    }
    const deleted = await deleteFileSafely(moduleName, filename);
    res.status(200).json({ success: true, message: deleted ? "Image deleted." : "Image was already removed." });
  } catch (err) {
    next(err);
  }
}
