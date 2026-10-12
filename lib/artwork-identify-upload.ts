export const IDENTIFY_MAX_FILE_BYTES = 8 * 1024 * 1024;

export const IDENTIFY_ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export const IDENTIFY_UNSUPPORTED_TYPE_MESSAGE =
  "지원하지 않는 이미지 형식이에요. JPG, PNG, WEBP 파일로 다시 시도해 주세요.";

export const IDENTIFY_FILE_TOO_LARGE_MESSAGE =
  "이미지가 너무 커요. 8MB 이하 사진으로 다시 시도해 주세요.";

export const IDENTIFY_READ_FAILURE_MESSAGE =
  "사진을 읽지 못했어요. 다른 파일로 다시 시도해 주세요.";

export const IDENTIFY_MISSING_FILE_MESSAGE = "이미지 파일을 첨부해 주세요.";

export function inferImageMimeType(file: {
  type?: string;
  name?: string;
}): string {
  const fromType = normalizeMimeType(file.type ?? "");
  if (fromType) {
    return fromType;
  }

  const name = (file.name ?? "").toLowerCase();
  if (name.endsWith(".jpg") || name.endsWith(".jpeg")) {
    return "image/jpeg";
  }
  if (name.endsWith(".png")) {
    return "image/png";
  }
  if (name.endsWith(".webp")) {
    return "image/webp";
  }
  if (name.endsWith(".gif")) {
    return "image/gif";
  }
  return "";
}

export function validateIdentifyImageFile(file: File): string | null {
  if (!file || file.size === 0) {
    return IDENTIFY_MISSING_FILE_MESSAGE;
  }

  const mimeType = inferImageMimeType(file);
  if (!IDENTIFY_ALLOWED_MIME_TYPES.has(mimeType)) {
    return IDENTIFY_UNSUPPORTED_TYPE_MESSAGE;
  }

  if (file.size > IDENTIFY_MAX_FILE_BYTES) {
    return IDENTIFY_FILE_TOO_LARGE_MESSAGE;
  }

  return null;
}

function normalizeMimeType(type: string): string {
  const normalized = type.toLowerCase().trim();
  if (normalized === "image/jpg" || normalized === "image/pjpeg") {
    return "image/jpeg";
  }
  return normalized;
}
