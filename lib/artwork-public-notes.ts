import { UUID_PATTERN } from "@/lib/artwork";

export const PUBLIC_NOTE_TEXT_MAX = 300;
export const PUBLIC_NOTE_NAME_MAX = 20;
export const PUBLIC_NOTE_LIST_LIMIT = 40;

export const PUBLIC_NOTE_SAVE_ERROR =
  "공개 감상을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.";
export const PUBLIC_NOTE_DELETE_ERROR =
  "공개 감상을 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.";
export const PUBLIC_NOTE_REPORT_ERROR =
  "신고를 남기지 못했어요. 잠시 후 다시 시도해 주세요.";
export const PUBLIC_NOTE_HIDE_ERROR =
  "이 감상을 숨기지 못했어요. 잠시 후 다시 시도해 주세요.";
export const PUBLIC_NOTE_TEXT_REQUIRED = "감상 내용을 입력해 주세요.";
export const PUBLIC_NOTE_TEXT_TOO_LONG = "감상은 300자까지 입력할 수 있어요.";
export const PUBLIC_NOTE_NAME_REQUIRED = "닉네임을 입력해 주세요.";
export const PUBLIC_NOTE_NAME_INVALID =
  "닉네임은 20자 이내여야 하고 이메일 주소는 사용할 수 없어요.";
export const PUBLIC_NOTE_PUBLISH_REQUIRED =
  "다른 사람에게 보이려면 공개를 선택해 주세요.";
export const PUBLIC_NOTE_RESTRICTED = "공개 감상을 작성할 수 없어요.";
export const PUBLIC_NOTE_DELETE_CONFIRM = "이 공개 감상을 삭제할까요?";
export const PUBLIC_NOTE_REPORT_CONFIRM =
  "이 감상을 부적절한 내용으로 신고할까요? 신고 내용은 다른 이용자에게 보이지 않아요.";
export const PUBLIC_NOTE_HIDE_CONFIRM = "이 감상을 내 화면에서 숨길까요?";

export class ArtworkPublicNoteError extends Error {
  code: "unauthenticated" | "not_found" | "validation" | "restricted" | "unknown";

  constructor(
    message: string,
    code: ArtworkPublicNoteError["code"] = "unknown",
  ) {
    super(message);
    this.name = "ArtworkPublicNoteError";
    this.code = code;
  }
}

export type ArtworkPublicNote = {
  id: string;
  artworkId: string;
  body: string;
  displayName: string;
  createdAt: string;
  updatedAt: string;
  mine: boolean;
};

export function sanitizePublicNoteBody(value: unknown): string {
  if (typeof value !== "string") {
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_TEXT_REQUIRED, "validation");
  }
  const trimmed = value.trim();
  if (!trimmed) {
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_TEXT_REQUIRED, "validation");
  }
  if (trimmed.length > PUBLIC_NOTE_TEXT_MAX) {
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_TEXT_TOO_LONG, "validation");
  }
  return trimmed;
}

export function sanitizePublicNickname(value: unknown): string {
  if (typeof value !== "string") {
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_NAME_REQUIRED, "validation");
  }
  const trimmed = value.trim();
  if (!trimmed) {
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_NAME_REQUIRED, "validation");
  }
  if (
    trimmed.length > PUBLIC_NOTE_NAME_MAX ||
    trimmed.includes("@") ||
    /[\u0000-\u001f\u007f]/.test(trimmed)
  ) {
    throw new ArtworkPublicNoteError(PUBLIC_NOTE_NAME_INVALID, "validation");
  }
  return trimmed;
}

export function sanitizePublicNoteReason(value: unknown): string {
  const fallback = "부적절한 내용";
  if (typeof value !== "string") {
    return fallback;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return fallback;
  }
  return trimmed.slice(0, 200);
}

export function asPublicNoteUuid(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return UUID_PATTERN.test(trimmed) ? trimmed : null;
}
