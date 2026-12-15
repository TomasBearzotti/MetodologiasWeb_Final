import { useEffect, useId, useRef, useState } from "react";
import { getErrorMessage } from "../lib/api";
import {
  useUploadImageFromUrlMutation,
  useUploadImageMutation,
  type UploadFolder,
} from "../store/uploadsApi";

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

type UploadTab = "file" | "url";

interface ImageUploadProps {
  folder: UploadFolder;
  value: string;
  onChange: (url: string) => void;
  label?: string;
  error?: string;
  disabled?: boolean;
  onUploadingChange?: (isUploading: boolean) => void;
}

/**
 * Componente reutilizable de carga de imágenes hacia Cloudflare R2 (/api/uploads y /api/uploads/from-url).
 * Desacoplado del dominio para reutilizarse en `events`, `artists` y `venues`.
 */
export const ImageUpload = ({
  folder,
  value,
  onChange,
  label = "Imagen (opcional)",
  error,
  disabled = false,
  onUploadingChange,
}: ImageUploadProps) => {
  const inputId = useId();
  const urlInputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<UploadTab>("file");
  const [urlInput, setUrlInput] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const [uploadImage, { isLoading: isUploadingFile }] = useUploadImageMutation();
  const [uploadImageFromUrl, { isLoading: isImportingUrl }] = useUploadImageFromUrlMutation();

  const isBusy = isUploadingFile || isImportingUrl;

  useEffect(() => {
    onUploadingChange?.(isBusy);
  }, [isBusy, onUploadingChange]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    setLocalError(null);

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      setLocalError("Formato no permitido. Solo se aceptan imágenes JPEG, PNG o WebP.");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setLocalError("La imagen supera el tamaño máximo permitido de 5 MB.");
      return;
    }

    try {
      const result = await uploadImage({ file, folder }).unwrap();
      onChange(result.url);
    } catch (err) {
      setLocalError(getErrorMessage(err));
    }
  };

  const handleImportFromUrl = async () => {
    const trimmed = urlInput.trim();
    setLocalError(null);

    if (!trimmed) {
      setLocalError("Pegá una URL de imagen antes de importar.");
      return;
    }

    let parsed: URL;
    try {
      parsed = new URL(trimmed);
    } catch {
      setLocalError("La URL ingresada no es válida (ej. https://...).");
      return;
    }

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      setLocalError("La URL debe comenzar con http:// o https://.");
      return;
    }

    try {
      const result = await uploadImageFromUrl({ url: trimmed, folder }).unwrap();
      onChange(result.url);
      setUrlInput("");
    } catch (err) {
      setLocalError(getErrorMessage(err));
    }
  };

  const handleRemove = () => {
    setLocalError(null);
    onChange("");
  };

  const displayedError = localError ?? error;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={activeTab === "file" ? inputId : urlInputId}
          className="block text-sm font-medium text-slate-700"
        >
          {label}
        </label>

        <div
          role="tablist"
          aria-label="Modo de carga de imagen"
          className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-medium"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "file"}
            disabled={disabled || isBusy}
            onClick={() => {
              setLocalError(null);
              setActiveTab("file");
            }}
            className={`rounded-md px-2.5 py-1 transition ${
              activeTab === "file"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Subir archivo
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "url"}
            disabled={disabled || isBusy}
            onClick={() => {
              setLocalError(null);
              setActiveTab("url");
            }}
            className={`rounded-md px-2.5 py-1 transition ${
              activeTab === "url"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Desde URL
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={disabled || isBusy}
        onChange={(e) => void handleFileChange(e)}
        className="sr-only"
      />

      <div className="space-y-3 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-4">
        {value && (
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-3 sm:flex-row sm:items-center">
            <img
              src={value}
              alt="Vista previa de la imagen cargada"
              className="h-28 w-44 rounded-lg border border-slate-200 bg-white object-cover shadow-xs"
            />
            <div className="flex-1 space-y-2">
              <p className="break-all text-xs text-slate-500">{value}</p>
              <div className="flex flex-wrap items-center gap-2">
                {activeTab === "file" && (
                  <button
                    type="button"
                    disabled={disabled || isBusy}
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isUploadingFile ? "Subiendo..." : "Cambiar imagen"}
                  </button>
                )}
                <button
                  type="button"
                  disabled={disabled || isBusy}
                  onClick={handleRemove}
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Quitar
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "file" && !value && (
          <div className="flex flex-col items-center justify-center gap-2 py-2 text-center">
            <button
              type="button"
              disabled={disabled || isBusy}
              onClick={() => fileInputRef.current?.click()}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            >
              {isUploadingFile ? "Subiendo imagen..." : "Seleccionar imagen"}
            </button>
            <p className="text-xs text-slate-500">
              Formatos permitidos: JPG, PNG o WebP · Tamaño máximo: 5 MB
            </p>
          </div>
        )}

        {activeTab === "url" && (
          <div className="space-y-2">
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id={urlInputId}
                type="url"
                value={urlInput}
                disabled={disabled || isBusy}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void handleImportFromUrl();
                  }
                }}
                placeholder="https://ejemplo.com/poster.jpg"
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none disabled:opacity-60"
              />
              <button
                type="button"
                disabled={disabled || isBusy || urlInput.trim().length === 0}
                onClick={() => void handleImportFromUrl()}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
              >
                {isImportingUrl ? "Importando..." : "Importar a R2"}
              </button>
            </div>
            <p className="text-xs text-slate-500">
              El servidor descarga la imagen (JPG, PNG o WebP ≤ 5 MB) y la guarda automáticamente en
              Cloudflare R2.
            </p>
          </div>
        )}

        {isBusy && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2 text-xs font-medium text-brand-700"
          >
            <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
            {isImportingUrl
              ? "Descargando imagen y guardando en Cloudflare R2..."
              : "Subiendo archivo a Cloudflare R2..."}
          </div>
        )}
      </div>

      {displayedError && (
        <p role="alert" className="text-xs font-medium text-red-600">
          {displayedError}
        </p>
      )}
    </div>
  );
};
