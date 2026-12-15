import { randomUUID } from "node:crypto";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

export const ALLOWED_UPLOAD_FOLDERS = ["events", "artists", "venues"] as const;
export type UploadFolder = (typeof ALLOWED_UPLOAD_FOLDERS)[number];

export const ALLOWED_IMAGE_MIME_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface UploadedImageResult {
  url: string;
  key: string;
}

interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  publicUrl: string;
}

class StorageHttpError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "StorageHttpError";
    this.statusCode = statusCode;
  }
}

let cachedClient: S3Client | null = null;
let cachedConfig: R2Config | null = null;

function readR2Config(): R2Config {
  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucketName = process.env.R2_BUCKET_NAME?.trim();
  const publicUrl = process.env.R2_PUBLIC_URL?.trim();

  if (!accountId || !accessKeyId || !secretAccessKey || !bucketName || !publicUrl) {
    throw new StorageHttpError(
      "El almacenamiento de imágenes (Cloudflare R2) no está configurado en el servidor.",
      503,
    );
  }

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucketName,
    publicUrl: publicUrl.replace(/\/+$/, ""),
  };
}

function getR2Client(): { client: S3Client; config: R2Config } {
  if (!cachedClient || !cachedConfig) {
    const config = readR2Config();
    cachedClient = new S3Client({
      region: "auto",
      endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    });
    cachedConfig = config;
  }

  return { client: cachedClient, config: cachedConfig };
}

export function resolveUploadFolder(rawFolder: unknown): UploadFolder | null {
  if (rawFolder === undefined || rawFolder === null || rawFolder === "") {
    return "events";
  }

  if (typeof rawFolder !== "string") {
    return null;
  }

  const normalized = rawFolder.trim().toLowerCase();
  if ((ALLOWED_UPLOAD_FOLDERS as readonly string[]).includes(normalized)) {
    return normalized as UploadFolder;
  }

  return null;
}

export function isAllowedImageMimeType(mimeType: string): boolean {
  return Object.prototype.hasOwnProperty.call(ALLOWED_IMAGE_MIME_TYPES, mimeType);
}

export function getR2PublicUrl(): string {
  return readR2Config().publicUrl;
}

function isPrivateOrLocalHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");

  if (
    host === "localhost" ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    return true;
  }

  // IPv4 private / loopback / link-local / CGNAT ranges
  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (ipv4Match) {
    const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    ) {
      return true;
    }
  }

  // IPv6 ULA (fc00::/7) and link-local (fe80::/10)
  if (/^(fc|fd|fe8|fe9|fea|feb)/i.test(host)) {
    return true;
  }

  return false;
}

export async function downloadImageFromUrl(
  rawUrl: string,
): Promise<{ buffer: Buffer; mimeType: string }> {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl.trim());
  } catch {
    throw new StorageHttpError("La URL de la imagen no tiene un formato válido.", 400);
  }

  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    throw new StorageHttpError("Solo se permiten URLs públicas con protocolo http o https.", 400);
  }

  if (isPrivateOrLocalHostname(parsedUrl.hostname)) {
    throw new StorageHttpError("No se permiten URLs hacia hosts locales o redes privadas.", 400);
  }

  let response: Response;
  try {
    response = await fetch(parsedUrl.toString(), {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(10_000),
      headers: {
        Accept: "image/webp,image/png,image/jpeg,*/*;q=0.8",
      },
    });
  } catch {
    throw new StorageHttpError(
      "No se pudo descargar la imagen desde la URL indicada (tiempo agotado o error de red).",
      400,
    );
  }

  if (!response.ok) {
    throw new StorageHttpError(
      `La URL devolvió un error HTTP ${response.status} al intentar descargar la imagen.`,
      400,
    );
  }

  const rawContentType = response.headers.get("content-type") ?? "";
  const mimeType = rawContentType.split(";")[0]?.trim().toLowerCase() ?? "";

  if (!isAllowedImageMimeType(mimeType)) {
    throw new StorageHttpError(
      "La URL no apunta a una imagen válida. Solo se aceptan JPEG, PNG o WebP.",
      400,
    );
  }

  const contentLengthHeader = response.headers.get("content-length");
  if (contentLengthHeader) {
    const contentLength = Number(contentLengthHeader);
    if (!Number.isNaN(contentLength) && contentLength > MAX_UPLOAD_SIZE_BYTES) {
      throw new StorageHttpError("La imagen remota supera el tamaño máximo permitido de 5 MB.", 400);
    }
  }

  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.byteLength === 0) {
    throw new StorageHttpError("La imagen descargada está vacía.", 400);
  }

  if (buffer.byteLength > MAX_UPLOAD_SIZE_BYTES) {
    throw new StorageHttpError("La imagen remota supera el tamaño máximo permitido de 5 MB.", 400);
  }

  return { buffer, mimeType };
}

export async function uploadImageFromUrl(params: {
  url: string;
  folder: UploadFolder;
}): Promise<UploadedImageResult> {
  const { buffer, mimeType } = await downloadImageFromUrl(params.url);
  return uploadImageToR2({
    buffer,
    mimeType,
    folder: params.folder,
  });
}

export async function uploadImageToR2(params: {
  buffer: Buffer;
  mimeType: string;
  folder: UploadFolder;
}): Promise<UploadedImageResult> {
  const ext = ALLOWED_IMAGE_MIME_TYPES[params.mimeType];
  if (!ext) {
    throw new StorageHttpError(
      "Formato de archivo no permitido. Solo se aceptan imágenes JPEG, PNG o WebP.",
      400,
    );
  }

  const { client, config } = getR2Client();
  const key = `${params.folder}/${randomUUID()}.${ext}`;

  await client.send(
    new PutObjectCommand({
      Bucket: config.bucketName,
      Key: key,
      Body: params.buffer,
      ContentType: params.mimeType,
    }),
  );

  return {
    url: `${config.publicUrl}/${key}`,
    key,
  };
}
