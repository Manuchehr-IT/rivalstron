// Список синхронизирован с allow-list на бэкенде (_ALLOWED_TYPES в UpdateBrandImage/AddProductImage) —
// GIF туда намеренно не входит.
export const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"])
export const ALLOWED_IMAGE_ACCEPT = "image/jpeg,image/png,image/webp"

export function isAllowedImageType(file: File): boolean {
  return ALLOWED_IMAGE_TYPES.has(file.type)
}
