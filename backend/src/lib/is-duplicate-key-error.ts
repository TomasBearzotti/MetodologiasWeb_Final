// Mongo tira el codigo 11000 cuando se viola un indice unique (ej: email o codigo repetido).
export function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: unknown }).code === 11000
  );
}
