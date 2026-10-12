import type { Artwork } from "@/lib/artwork";

export type IdentifyConfidence = "high" | "medium" | "low";
export type IdentifyImageQuality = "sufficient" | "insufficient";
export type IdentifyStatus = "matched" | "uncertain" | "no_match";
export type IdentifyMatchSource = "visual" | "image_label";
export type PersonalArtworkMetadataSource = "user_entered" | "image_label";

/** Text actually visible in the uploaded photo. Never verified catalog metadata. */
export type ArtworkVisibleText = {
  hasArtworkLabel: boolean;
  visibleText: string | null;
  detectedArtist: string | null;
  detectedTitle: string | null;
  detectedYear: string | null;
  detectedMuseumOrInstitution: string | null;
  textConfidence: IdentifyConfidence;
};

export type ArtworkVisualReading = {
  colors: string | null;
  composition: string | null;
  technique: string | null;
  subjects: string | null;
  artisticTraits: string | null;
};

/** Cautious formal traits for photographed objects. Never identity claims. */
export type ArtworkObjectVisualFeatures = {
  objectCategory?: string | null;
  material?: string | null;
  dominantColor?: string | null;
  bodyShape?: string | null;
  neckShape?: string | null;
  rimShape?: string | null;
  baseShape?: string | null;
  surface?: string | null;
  decorationLevel?: string | null;
  visibleMotifs?: string[] | null;
  estimatedTradition?: string | null;
};

export type ArtworkIdentifyAnalysis = {
  possibleTitle: string | null;
  possibleArtist: string | null;
  possibleMovement: string | null;
  visualFeatures: string[];
  visualReading: ArtworkVisualReading;
  identityConfidence: IdentifyConfidence;
  confidence: IdentifyConfidence;
  /** Photograph quality. Not a match score and never a percentage. */
  imageQuality?: IdentifyImageQuality | null;
  fallbackDescription?: string;
  objectVisual?: ArtworkObjectVisualFeatures | null;
  visibleText?: ArtworkVisibleText | null;
};

export type ArtworkIdentifyCandidate = Artwork;
export type ArtworkSimilarWork = Artwork & {
  similarReason?: string | null;
};

export type ArtworkIdentifyResponse = {
  status: IdentifyStatus;
  /** Visual composition match vs image-extracted label matched to catalog. */
  matchSource?: IdentifyMatchSource;
  /** Could actually be the photographed work. Never mix with similarArtworks. */
  candidates: ArtworkIdentifyCandidate[];
  /** Catalog works that resemble the photo. Never claimed as identity. */
  similarArtworks: ArtworkSimilarWork[];
  analysis: ArtworkIdentifyAnalysis;
};

export type IdentityVisualVerification = {
  matchId: string | null;
  confidence: IdentifyConfidence;
  skipped?: boolean;
  skipReason?: "no_images" | "no_api_key" | "request_failed";
};

export const EMPTY_VISUAL_READING: ArtworkVisualReading = {
  colors: null,
  composition: null,
  technique: null,
  subjects: null,
  artisticTraits: null,
};

export const NO_MATCH_FALLBACK =
  "현재 작품 데이터에서 정확히 찾지 못했어요.";
export const IDENTIFY_UNRELIABLE_MESSAGE = "작품을 정확히 식별하지 못했어요";
export const IDENTIFY_RETAKE_MESSAGE =
  "사진이 흐리거나 작품이 잘렸거나 어두워요. 다시 찍어 주세요.";
export const ASK_SIMILAR_PROMPT = "비슷한 작품을 찾아볼까요?";
export const ASK_SIMILAR_ACTION = "유사한 작품 찾기";
export const ASK_VISUAL_ACTION = "사진 설명 보기";
export const NO_SIMILAR_FALLBACK = "비슷한 작품을 찾지 못했어요.";

export const SIMILAR_WORKS_TITLE = "비슷한 작품을 찾았어요";
export const SIMILAR_WORKS_SUPPORTING =
  "정확한 작품은 찾지 못했지만, 사진의 특징과 비슷한 작품이에요.";
export const SIMILAR_WORK_BADGE = "비슷한 작품";
export const SIMILAR_WORK_ACTION = "작품 보기";
export const VISUAL_FEATURES_TITLE = "사진에서 보이는 특징";
export const VISUAL_EXPLANATION_TITLE = "사진 속 작품을 살펴봤어요";
export const VISUAL_EXPLANATION_LOADING = "사진을 살펴보고 있어요…";
export const VISUAL_EXPLANATION_DISCLAIMER =
  "※ 위 설명은 사진에서 보이는 시각적 특징을 바탕으로 한 분석이에요. 실제 작품의 작가, 작품명, 제작 시기나 미술사적 분류를 식별한 것은 아니에요.";
export const ASK_ARTWORK_INFO_TITLE = "이 작품의 정보를 알고 있나요?";
export const ASK_ARTWORK_INFO_COPY =
  "작가와 작품명을 알려주면 더 자세히 설명해드릴게요.";
export const ASK_ARTWORK_ARTIST_LABEL = "작가명";
export const ASK_ARTWORK_ARTIST_PLACEHOLDER = "예: 빈센트 반 고흐";
export const ASK_ARTWORK_TITLE_LABEL = "작품명";
export const ASK_ARTWORK_TITLE_PLACEHOLDER = "예: 별이 빛나는 밤";
export const ASK_ARTWORK_FOLLOWUP_ACTION = "추가 설명 받기";
export const ASK_ARTWORK_FOLLOWUP_LOADING = "설명을 준비하고 있어요…";
export const ASK_ARTWORK_FOLLOWUP_EMPTY =
  "작가명 또는 작품명을 입력해 주세요.";
export const USER_PROVIDED_INFO_TITLE = "입력해주신 정보";
export const USER_PROVIDED_INFO_PREFIX = "사용자 입력:";
export const IMAGE_LABEL_INFO_PREFIX = "사진에서 읽은 정보:";
export const IMAGE_LABEL_CATALOG_TITLE = "사진 속 작품 정보를 확인했어요";
export const IMAGE_LABEL_FOUND_TITLE =
  "사진 속 안내문에서 작품 정보를 찾았어요";
export const IMAGE_LABEL_CONFIRM_COPY =
  "사진에서 읽은 정보예요. 맞는지 확인해 주세요.";
export const IMAGE_LABEL_CONFIRM_ACTION = "맞아요, 설명해줘";
export const IMAGE_LABEL_EDIT_ACTION = "수정하기";
export const CATALOG_MATCH_TITLE = "데이터베이스에서 해당 작품을 찾았어요";
export const CATALOG_MATCH_ACTION = "작품 상세 보기";
export const SAVE_PERSONAL_PROMPT = "이 작품을 컬렉션에 남겨둘까요?";
export const SAVE_PERSONAL_COPY =
  "사진과 AI 설명을 함께 저장해 나중에 다시 볼 수 있어요.";
export const SAVE_PERSONAL_ACTION = "컬렉션에 저장";
export const PERSONAL_ARTWORK_DEFAULT_TITLE = "내가 발견한 작품";

export type NoMatchVisualExplanation = {
  scene: string;
  color: string;
  brushwork: string;
  features: string;
  similarStyle: string;
  viewing: string;
};

export type NoMatchFollowUpExplanation = {
  understanding: string;
  artistTraits: string;
  viewingPoints: string;
  relatedWorks: string;
};

export type NoMatchCatalogMatch = {
  id: string;
  title: string;
  artist: string;
};

export type NoMatchExplainVisualResponse = {
  explanation: NoMatchVisualExplanation;
};

export type NoMatchExplainFollowUpResponse = {
  userArtist: string | null;
  userTitle: string | null;
  catalogMatch: NoMatchCatalogMatch | null;
  explanation: NoMatchFollowUpExplanation;
};

export const EMPTY_NO_MATCH_VISUAL_EXPLANATION: NoMatchVisualExplanation = {
  scene: "",
  color: "",
  brushwork: "",
  features: "",
  similarStyle: "",
  viewing: "",
};
export const IDENTIFY_CANDIDATES_TITLE = "후보 작품을 찾았어요";
export const IDENTIFY_CANDIDATES_SUPPORTING =
  "정확한 작품은 확신하지 못했어요. 아래 작품 중 맞는 작품이 있는지 확인해 주세요.";
export const IDENTIFY_CANDIDATE_BADGE = "후보 작품";

export const IDENTIFY_ERROR_MESSAGE =
  "작품을 찾는 중 문제가 발생했어요.";

export type ArtworkSimilarSearchResponse = {
  similarArtworks: ArtworkSimilarWork[];
};
