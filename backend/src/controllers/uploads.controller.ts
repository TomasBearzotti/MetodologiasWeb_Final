import { NextFunction, Request, Response } from "express";
import multer from "multer";
import {
  ALLOWED_UPLOAD_FOLDERS,
  isAllowedImageMimeType,
  MAX_UPLOAD_SIZE_BYTES,
  resolveUploadFolder,
  uploadImageFromUrl,
  uploadImageToR2,
} from "../services/storage.service.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!isAllowedImageMimeType(file.mimetype)) {
      cb(
        new Error(
          "Formato de archivo no permitido. Solo se aceptan imágenes JPEG, PNG o WebP.",
        ),
      );
      return;
    }
    cb(null, true);
  },
});

export function uploadSingleImageMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  upload.single("file")(req, res, (err: unknown) => {
    if (!err) {
      next();
      return;
    }

    if (err instanceof multer.MulterError) {
      const message =
        err.code === "LIMIT_FILE_SIZE"
          ? "La imagen supera el tamaño máximo permitido de 5 MB."
          : `Error al procesar el archivo adjunto (${err.code}).`;
      res.status(400).json({ success: false, error: { message } });
      return;
    }

    if (err instanceof Error) {
      res.status(400).json({ success: false, error: { message: err.message } });
      return;
    }

    res.status(400).json({
      success: false,
      error: { message: "No se pudo procesar el archivo enviado." },
    });
  });
}

export async function uploadImage(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        error: { message: "Debés adjuntar una imagen en el campo 'file'." },
      });
      return;
    }

    const rawFolder =
      (req.body as Record<string, unknown> | undefined)?.folder ?? req.query.folder;
    const folder = resolveUploadFolder(rawFolder);

    if (!folder) {
      res.status(400).json({
        success: false,
        error: {
          message: `Carpeta inválida. Valores permitidos: ${ALLOWED_UPLOAD_FOLDERS.join(", ")}.`,
        },
      });
      return;
    }

    const result = await uploadImageToR2({
      buffer: req.file.buffer,
      mimeType: req.file.mimetype,
      folder,
    });

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function uploadImageByUrl(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const rawUrl = typeof body.url === "string" ? body.url.trim() : "";

    if (!rawUrl) {
      res.status(400).json({
        success: false,
        error: { message: "Debés enviar una URL de imagen válida en el campo 'url'." },
      });
      return;
    }

    const folder = resolveUploadFolder(body.folder ?? req.query.folder);
    if (!folder) {
      res.status(400).json({
        success: false,
        error: {
          message: `Carpeta inválida. Valores permitidos: ${ALLOWED_UPLOAD_FOLDERS.join(", ")}.`,
        },
      });
      return;
    }

    const result = await uploadImageFromUrl({ url: rawUrl, folder });
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}
