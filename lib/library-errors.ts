export const FAVORITE_SAVE_ERROR =
  "저장하지 못했어요. 잠시 후 다시 시도해 주세요.";
export const EXHIBITION_SAVE_ERROR =
  "전시를 저장하지 못했어요. 잠시 후 다시 시도해 주세요.";
export const COLLECTION_CREATE_ERROR =
  "컬렉션을 만들지 못했어요. 잠시 후 다시 시도해 주세요.";
export const COLLECTION_DUPLICATE_ITEM =
  "이미 이 컬렉션에 있는 작품이에요.";
export const COLLECTION_UNAVAILABLE =
  "이 컬렉션을 찾을 수 없거나 볼 수 없어요.";
export const COLLECTION_UPDATE_ERROR =
  "컬렉션을 수정하지 못했어요. 잠시 후 다시 시도해 주세요.";
export const COLLECTION_DELETE_ERROR =
  "컬렉션을 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.";
export const COLLECTION_ITEM_REMOVE_ERROR =
  "작품을 빼지 못했어요. 잠시 후 다시 시도해 주세요.";
export const COLLECTION_ITEM_ADD_ERROR =
  "컬렉션에 담지 못했어요. 잠시 후 다시 시도해 주세요.";
export const PERSONAL_ARTWORK_SAVE_ERROR =
  "저장하지 못했어요. 잠시 후 다시 시도해 주세요.";

export class UserLibraryError extends Error {
  code:
    | "unauthenticated"
    | "duplicate"
    | "not_found"
    | "validation"
    | "unknown";

  constructor(
    message: string,
    code: UserLibraryError["code"] = "unknown",
  ) {
    super(message);
    this.name = "UserLibraryError";
    this.code = code;
  }
}
