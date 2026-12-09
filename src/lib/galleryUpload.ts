const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const HEIC_EXTENSIONS = /\.(heic|heif)$/i;
const HEIC_TYPES = new Set(["image/heic", "image/heif", "image/heic-sequence", "image/heif-sequence"]);
const ALLOWED_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);

export function isHeicFile(file: File): boolean {
  return HEIC_TYPES.has(file.type.toLowerCase()) || HEIC_EXTENSIONS.test(file.name);
}

export function validateGalleryFile(file: File): string | null {
  if (!isHeicFile(file) && file.type && !ALLOWED_TYPES.has(file.type.toLowerCase())) {
    return `"${file.name}" não é uma imagem suportada. Use JPEG, PNG, WebP ou HEIC.`;
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return `"${file.name}" excede o limite de 10 MB.`;
  }

  return null;
}

export async function prepareGalleryFile(file: File): Promise<File> {
  if (!isHeicFile(file)) return file;

  const { default: heic2any } = await import("heic2any");
  const converted = await heic2any({
    blob: file,
    toType: "image/jpeg",
    quality: 0.9,
  });

  const blob = Array.isArray(converted) ? converted[0] : converted;
  const name = `${file.name.replace(HEIC_EXTENSIONS, "") || "foto"}.jpg`;

  return new File([blob], name, { type: "image/jpeg" });
}
