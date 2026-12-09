export type FileKind =
  | "image"
  | "pdf"
  | "doc"
  | "sheet"
  | "slides"
  | "archive"
  | "text"
  | "other";

const PREVIEWABLE_MIMES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "application/pdf",
  "text/plain",
  "text/csv",
]);

export const FILE_DRAG_TYPE = "application/x-d3tec-file";

export function hasFileDrag(dataTransfer: DataTransfer) {
  return Array.from(dataTransfer.types).includes(FILE_DRAG_TYPE);
}

export function formatFileDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function formatFileSize(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";

  const units = ["B", "KB", "MB", "GB", "TB"];
  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / 1024 ** exponent;
  const digits = exponent === 0 ? 0 : value >= 100 ? 0 : value >= 10 ? 1 : 2;

  return `${value.toFixed(digits).replace(".", ",")} ${units[exponent]}`;
}

export function extensionOf(name: string) {
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot + 1).toLowerCase() : "";
}

export function fileKind(mime: string, name = ""): FileKind {
  if (mime.startsWith("image/")) return "image";
  if (mime === "application/pdf") return "pdf";
  if (mime === "text/plain" || mime === "text/csv") return "text";
  if (mime.includes("spreadsheet") || mime.includes("ms-excel")) return "sheet";
  if (mime.includes("presentation") || mime.includes("ms-powerpoint")) {
    return "slides";
  }
  if (
    mime.includes("wordprocessing") ||
    mime === "application/msword" ||
    mime.includes("opendocument.text")
  ) {
    return "doc";
  }
  if (mime.includes("zip") || mime.includes("compressed")) return "archive";

  const extension = extensionOf(name);
  if (["doc", "docx", "odt", "rtf"].includes(extension)) return "doc";
  if (["xls", "xlsx", "ods", "csv"].includes(extension)) return "sheet";
  if (["ppt", "pptx", "odp"].includes(extension)) return "slides";
  if (["zip", "rar", "7z", "tar", "gz"].includes(extension)) return "archive";
  if (["txt", "md", "log"].includes(extension)) return "text";

  return "other";
}

export function isPreviewable(mime: string) {
  return PREVIEWABLE_MIMES.has(mime);
}

export function isImage(mime: string) {
  return mime.startsWith("image/");
}

export function isPdf(mime: string) {
  return mime === "application/pdf";
}

export function isText(mime: string) {
  return mime === "text/plain" || mime === "text/csv";
}
