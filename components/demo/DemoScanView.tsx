"use client";

// FROZEN WANTED DEMO — do not modify unless explicitly requested

import {
  ASK_ARTWORK_ARTIST_LABEL,
  ASK_ARTWORK_ARTIST_PLACEHOLDER,
  ASK_ARTWORK_FOLLOWUP_ACTION,
  ASK_ARTWORK_FOLLOWUP_EMPTY,
  ASK_ARTWORK_FOLLOWUP_LOADING,
  ASK_ARTWORK_INFO_COPY,
  ASK_ARTWORK_INFO_TITLE,
  ASK_ARTWORK_TITLE_LABEL,
  ASK_ARTWORK_TITLE_PLACEHOLDER,
  ASK_SIMILAR_ACTION,
  ASK_SIMILAR_PROMPT,
  ASK_VISUAL_ACTION,
  CATALOG_MATCH_ACTION,
  CATALOG_MATCH_TITLE,
  EMPTY_VISUAL_READING,
  IDENTIFY_CANDIDATE_BADGE,
  IDENTIFY_CANDIDATES_SUPPORTING,
  IDENTIFY_CANDIDATES_TITLE,
  IDENTIFY_ERROR_MESSAGE,
  IMAGE_LABEL_CATALOG_TITLE,
  IMAGE_LABEL_CONFIRM_ACTION,
  IMAGE_LABEL_CONFIRM_COPY,
  IMAGE_LABEL_EDIT_ACTION,
  IMAGE_LABEL_FOUND_TITLE,
  NO_MATCH_FALLBACK,
  NO_SIMILAR_FALLBACK,
  SAVE_PERSONAL_ACTION,
  SAVE_PERSONAL_COPY,
  SAVE_PERSONAL_PROMPT,
  SIMILAR_WORK_ACTION,
  SIMILAR_WORK_BADGE,
  SIMILAR_WORKS_TITLE,
  USER_PROVIDED_INFO_TITLE,
  VISUAL_EXPLANATION_DISCLAIMER,
  VISUAL_EXPLANATION_LOADING,
  VISUAL_EXPLANATION_TITLE,
  type ArtworkIdentifyAnalysis,
  type ArtworkIdentifyCandidate,
  type ArtworkIdentifyResponse,
  type ArtworkSimilarSearchResponse,
  type ArtworkSimilarWork,
  type IdentifyMatchSource,
  type NoMatchCatalogMatch,
  type NoMatchExplainFollowUpResponse,
  type NoMatchExplainVisualResponse,
  type NoMatchFollowUpExplanation,
  type NoMatchVisualExplanation,
  type PersonalArtworkMetadataSource,
} from "@/lib/artwork-identify-types";
import { hasUsefulArtworkLabelText } from "@/lib/artwork-identify-label";
import {
  IDENTIFY_READ_FAILURE_MESSAGE,
  validateIdentifyImageFile,
} from "@/lib/artwork-identify-upload";
import {
  buildNoMatchVisualFallback,
  formatNoMatchExplanationSummary,
  formatUserProvidedLine,
  hedgeObservation,
  noMatchFollowUpSectionRows,
  noMatchVisualSectionRows,
} from "@/lib/artwork-identify-visual";
import {
  PERSONAL_ARTWORK_SAVE_ERROR,
  PersonalArtworkError,
  savePersonalArtwork,
} from "@/lib/personal-artworks";
import {
  addPersonalArtworkToCollection,
  UserLibraryError,
  type UserCollection,
} from "@/lib/user-library";
import { AddToCollectionButton } from "@/components/demo/ui/AddToCollectionButton";
import { ArtworkImage } from "@/components/demo/ui/ArtworkImage";
import {
  artworkDisplayArtist,
  artworkDisplayTitle,
  artworkImageAlt,
  artworkMuseumName,
  artworkYearLabel,
} from "@/lib/artwork";
import { getArtworkImageUrls } from "@/lib/artwork-image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type RefObject,
} from "react";

const CLIENT_TIMEOUT_MS = 52_000;

type ScanStep =
  | "idle"
  | "preview"
  | "analyzing"
  | "matched"
  | "uncertain"
  | "no_match"
  | "label_found"
  | "searching_similar"
  | "similar_found"
  | "visual"
  | "error";

type PersonalSaveState = "idle" | "saving" | "saved" | "error";

export function ScanView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const cameraInputId = useId();
  const galleryInputId = useId();
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const imageFileRef = useRef<File | null>(null);
  const personalArtworkIdRef = useRef<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const requestIdRef = useRef(0);

  const [step, setStep] = useState<ScanStep>("idle");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<ArtworkIdentifyCandidate[]>([]);
  const [similarArtworks, setSimilarArtworks] = useState<ArtworkSimilarWork[]>([]);
  const [analysis, setAnalysis] = useState<ArtworkIdentifyAnalysis | null>(null);
  const [similarSearchEmpty, setSimilarSearchEmpty] = useState(false);
  const [saveState, setSaveState] = useState<PersonalSaveState>("idle");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [visualExplanation, setVisualExplanation] =
    useState<NoMatchVisualExplanation | null>(null);
  const [visualLoading, setVisualLoading] = useState(false);
  const [userArtistInput, setUserArtistInput] = useState("");
  const [userTitleInput, setUserTitleInput] = useState("");
  const [submittedUserArtist, setSubmittedUserArtist] = useState<string | null>(
    null,
  );
  const [submittedUserTitle, setSubmittedUserTitle] = useState<string | null>(
    null,
  );
  const [followUp, setFollowUp] = useState<NoMatchFollowUpExplanation | null>(
    null,
  );
  const [catalogMatch, setCatalogMatch] = useState<NoMatchCatalogMatch | null>(
    null,
  );
  const [followUpLoading, setFollowUpLoading] = useState(false);
  const [followUpError, setFollowUpError] = useState<string | null>(null);
  const [matchSource, setMatchSource] = useState<IdentifyMatchSource | null>(
    null,
  );
  const [labelInfoMode, setLabelInfoMode] = useState(false);
  const [metadataSource, setMetadataSource] =
    useState<PersonalArtworkMetadataSource | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function resetInputs() {
    if (cameraInputRef.current) {
      cameraInputRef.current.value = "";
    }
    if (galleryInputRef.current) {
      galleryInputRef.current.value = "";
    }
  }

  function resetNoMatchUi() {
    setVisualExplanation(null);
    setVisualLoading(false);
    setUserArtistInput("");
    setUserTitleInput("");
    setSubmittedUserArtist(null);
    setSubmittedUserTitle(null);
    setFollowUp(null);
    setCatalogMatch(null);
    setFollowUpLoading(false);
    setFollowUpError(null);
    setMatchSource(null);
    setLabelInfoMode(false);
    setMetadataSource(null);
  }

  function resetScan() {
    requestIdRef.current += 1;
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    if (timeoutRef.current != null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    imageFileRef.current = null;
    personalArtworkIdRef.current = null;
    setError(null);
    setCandidates([]);
    setSimilarArtworks([]);
    setAnalysis(null);
    setSimilarSearchEmpty(false);
    setSaveState("idle");
    setSaveError(null);
    resetNoMatchUi();
    setPreviewUrl((current) => {
      if (current) {
        URL.revokeObjectURL(current);
      }
      return null;
    });
    setStep("idle");
    resetInputs();
  }

  useEffect(() => {
    if (searchParams.get("new") !== "1") {
      return;
    }
    resetScan();
    router.replace("/scan", { scroll: false });
  }, [searchParams, router]);

  function applyImage(file: File) {
    const validationError = validateIdentifyImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    imageFileRef.current = file;
    personalArtworkIdRef.current = null;
    setError(null);
    setCandidates([]);
    setSimilarArtworks([]);
    setAnalysis(null);
    setSimilarSearchEmpty(false);
    setSaveState("idle");
    setSaveError(null);
    resetNoMatchUi();
    setPreviewUrl((current) => {
      if (current) {
        URL.revokeObjectURL(current);
      }
      return URL.createObjectURL(file);
    });
    setStep("preview");
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    applyImage(file);
  }

  function confirmArtwork(id: string, openChat = false) {
    router.push(openChat ? `/artwork/${id}?tab=chat` : `/artwork/${id}`);
  }

  async function startSearch() {
    const file = imageFileRef.current;
    if (!file) {
      setError(IDENTIFY_READ_FAILURE_MESSAGE);
      setStep("idle");
      return;
    }

    setError(null);
    setCandidates([]);
    setSimilarArtworks([]);
    setAnalysis(null);
    setSimilarSearchEmpty(false);
    setSaveState("idle");
    setSaveError(null);
    resetNoMatchUi();
    setStep("analyzing");

    const requestId = ++requestIdRef.current;
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);
    timeoutRef.current = timeout;

    try {
      const body = new FormData();
      body.append("image", file);

      const response = await fetch("/api/artworks/identify", {
        method: "POST",
        body,
        signal: controller.signal,
      });

      const payload = (await response.json().catch(() => null)) as
        | ArtworkIdentifyResponse
        | { error?: string }
        | null;

      if (requestId !== requestIdRef.current) {
        return;
      }

      if (!response.ok) {
        if (response.status === 400 || response.status === 413 || response.status === 415) {
          const message =
            payload && "error" in payload && payload.error
              ? payload.error
              : IDENTIFY_ERROR_MESSAGE;
          setError(message);
          setStep("preview");
          return;
        }

        setError(IDENTIFY_ERROR_MESSAGE);
        setStep("error");
        return;
      }

      if (!payload || !("status" in payload)) {
        setError(IDENTIFY_ERROR_MESSAGE);
        setStep("error");
        return;
      }

      setAnalysis(payload.analysis);
      setCandidates((payload.candidates ?? []).slice(0, 3));
      setSimilarArtworks([]);
      setMatchSource(payload.matchSource ?? null);

      const detected = payload.analysis.visibleText;
      setUserArtistInput(detected?.detectedArtist ?? "");
      setUserTitleInput(detected?.detectedTitle ?? "");

      if (payload.status === "no_match" || (payload.candidates ?? []).length === 0) {
        if (hasUsefulArtworkLabelText(payload.analysis)) {
          setLabelInfoMode(true);
          setMetadataSource("image_label");
          setStep("label_found");
          return;
        }
        setLabelInfoMode(false);
        setMetadataSource(null);
        setStep("no_match");
        return;
      }

      setStep(payload.status === "matched" ? "matched" : "uncertain");
    } catch {
      if (requestId !== requestIdRef.current) {
        return;
      }
      setError(IDENTIFY_ERROR_MESSAGE);
      setStep("error");
    } finally {
      window.clearTimeout(timeout);
      if (timeoutRef.current === timeout) {
        timeoutRef.current = null;
      }
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  }

  async function startSimilarSearch() {
    const file = imageFileRef.current;
    if (!file || !analysis) {
      setError(IDENTIFY_ERROR_MESSAGE);
      setStep("error");
      return;
    }

    setError(null);
    setSimilarArtworks([]);
    setSimilarSearchEmpty(false);
    setStep("searching_similar");

    const requestId = ++requestIdRef.current;
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);
    timeoutRef.current = timeout;

    try {
      const body = new FormData();
      body.append("image", file);
      body.append("analysis", JSON.stringify(analysis));

      const response = await fetch("/api/artworks/identify/similar", {
        method: "POST",
        body,
        signal: controller.signal,
      });

      const payload = (await response.json().catch(() => null)) as
        | ArtworkSimilarSearchResponse
        | { error?: string }
        | null;

      if (requestId !== requestIdRef.current) {
        return;
      }

      if (!response.ok || !payload || !("similarArtworks" in payload)) {
        setError(IDENTIFY_ERROR_MESSAGE);
        setStep("error");
        return;
      }

      const found = (payload.similarArtworks ?? []).slice(0, 3);
      setSimilarArtworks(found);
      if (found.length > 0) {
        setSimilarSearchEmpty(false);
        setStep("similar_found");
        return;
      }

      setSimilarSearchEmpty(true);
      void startVisualExplanation();
    } catch {
      if (requestId !== requestIdRef.current) {
        return;
      }
      setError(IDENTIFY_ERROR_MESSAGE);
      setStep("error");
    } finally {
      window.clearTimeout(timeout);
      if (timeoutRef.current === timeout) {
        timeoutRef.current = null;
      }
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  }

  async function startVisualExplanation() {
    const file = imageFileRef.current;
    const currentAnalysis = analysis;
    if (!currentAnalysis) {
      setError(IDENTIFY_ERROR_MESSAGE);
      setStep("error");
      return;
    }

    setError(null);
    setFollowUp(null);
    setCatalogMatch(null);
    setFollowUpError(null);
    setVisualExplanation(null);
    setVisualLoading(true);
    setLabelInfoMode(false);
    setStep("visual");

    const requestId = ++requestIdRef.current;
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);
    timeoutRef.current = timeout;

    try {
      const body = new FormData();
      body.append("intent", "visual");
      body.append("analysis", JSON.stringify(currentAnalysis));
      if (file) {
        body.append("image", file);
      }

      const response = await fetch("/api/artworks/identify/explain", {
        method: "POST",
        body,
        signal: controller.signal,
      });
      const payload = (await response.json().catch(() => null)) as
        | NoMatchExplainVisualResponse
        | { error?: string }
        | null;

      if (requestId !== requestIdRef.current) {
        return;
      }

      if (!response.ok || !payload || !("explanation" in payload)) {
        setVisualExplanation(buildNoMatchVisualFallback(currentAnalysis));
        return;
      }

      setVisualExplanation(payload.explanation);
    } catch {
      if (requestId !== requestIdRef.current) {
        return;
      }
      setVisualExplanation(buildNoMatchVisualFallback(currentAnalysis));
    } finally {
      window.clearTimeout(timeout);
      if (timeoutRef.current === timeout) {
        timeoutRef.current = null;
      }
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      if (requestId === requestIdRef.current) {
        setVisualLoading(false);
      }
    }
  }

  async function startFollowUp(
    source?: PersonalArtworkMetadataSource,
  ) {
    const artist = userArtistInput.trim();
    const title = userTitleInput.trim();
    if (!artist && !title) {
      setFollowUpError(ASK_ARTWORK_FOLLOWUP_EMPTY);
      return;
    }

    const currentAnalysis = analysis;
    if (!currentAnalysis) {
      setFollowUpError(IDENTIFY_ERROR_MESSAGE);
      return;
    }

    const infoSource = source ?? metadataSource ?? "user_entered";
    setMetadataSource(infoSource);
    setFollowUpError(null);
    setFollowUp(null);
    setCatalogMatch(null);
    setFollowUpLoading(true);

    const requestId = ++requestIdRef.current;
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);
    timeoutRef.current = timeout;

    try {
      const body = new FormData();
      body.append("intent", "followup");
      body.append("analysis", JSON.stringify(currentAnalysis));
      body.append("artist", artist);
      body.append("title", title);
      body.append("metadataSource", infoSource);
      if (visualExplanation) {
        body.append("visualExplanation", JSON.stringify(visualExplanation));
      }
      const file = imageFileRef.current;
      if (file) {
        body.append("image", file);
      }

      const response = await fetch("/api/artworks/identify/explain", {
        method: "POST",
        body,
        signal: controller.signal,
      });
      const payload = (await response.json().catch(() => null)) as
        | NoMatchExplainFollowUpResponse
        | { error?: string }
        | null;

      if (requestId !== requestIdRef.current) {
        return;
      }

      if (!response.ok || !payload || !("explanation" in payload)) {
        const message =
          payload && "error" in payload && payload.error
            ? payload.error
            : IDENTIFY_ERROR_MESSAGE;
        setFollowUpError(message);
        return;
      }

      setSubmittedUserArtist(payload.userArtist);
      setSubmittedUserTitle(payload.userTitle);
      setCatalogMatch(payload.catalogMatch);
      setFollowUp(payload.explanation);
    } catch {
      if (requestId !== requestIdRef.current) {
        return;
      }
      setFollowUpError(IDENTIFY_ERROR_MESSAGE);
    } finally {
      window.clearTimeout(timeout);
      if (timeoutRef.current === timeout) {
        timeoutRef.current = null;
      }
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      if (requestId === requestIdRef.current) {
        setFollowUpLoading(false);
      }
    }
  }

  async function addPersonalFindToCollection(collection: UserCollection) {
    const file = imageFileRef.current;
    if (!file || !analysis) {
      throw new PersonalArtworkError(PERSONAL_ARTWORK_SAVE_ERROR);
    }

    const alreadySavedToCollection = saveState === "saved";
    setSaveState("saving");
    setSaveError(null);
    try {
      if (!personalArtworkIdRef.current) {
        const explanationRows = visualExplanation
          ? noMatchVisualSectionRows(visualExplanation)
          : scanVisualExplanationRows(analysis);
        const saved = await savePersonalArtwork({
          file,
          analysis,
          visualSummary:
            formatNoMatchExplanationSummary(explanationRows) || null,
          userArtist: submittedUserArtist ?? userArtistInput,
          userTitle: submittedUserTitle ?? userTitleInput,
          metadataSource:
            metadataSource ??
            (submittedUserArtist ||
            submittedUserTitle ||
            userArtistInput.trim() ||
            userTitleInput.trim()
              ? "user_entered"
              : null),
        });
        personalArtworkIdRef.current = saved.id;
      }

      await addPersonalArtworkToCollection(
        collection.id,
        personalArtworkIdRef.current,
      );
      setSaveState("saved");
    } catch (caught) {
      if (caught instanceof UserLibraryError && caught.code === "duplicate") {
        setSaveState("saved");
        setSaveError(null);
        throw caught;
      }
      setSaveState(alreadySavedToCollection ? "saved" : "error");
      if (
        (caught instanceof PersonalArtworkError ||
          caught instanceof UserLibraryError) &&
        caught.code === "unauthenticated"
      ) {
        setSaveError("로그인이 필요해요.");
      } else {
        setSaveError(PERSONAL_ARTWORK_SAVE_ERROR);
      }
      throw caught;
    }
  }

  return (
    <div className="page-screen">
      <HiddenFileInputs
        cameraId={cameraInputId}
        galleryId={galleryInputId}
        cameraRef={cameraInputRef}
        galleryRef={galleryInputRef}
        onChange={onFileChange}
      />

      {step === "idle" ? (
        <IdleState
          cameraInputId={cameraInputId}
          galleryInputId={galleryInputId}
          error={error}
        />
      ) : null}

      {step === "preview" && previewUrl ? (
        <PreviewState
          previewUrl={previewUrl}
          error={error}
          onSearch={() => {
            void startSearch();
          }}
          onChooseAnother={resetScan}
          onPreviewError={() => {
            setError(IDENTIFY_READ_FAILURE_MESSAGE);
            imageFileRef.current = null;
            personalArtworkIdRef.current = null;
            setStep("idle");
            setPreviewUrl((current) => {
              if (current) {
                URL.revokeObjectURL(current);
              }
              return null;
            });
            resetInputs();
          }}
        />
      ) : null}

      {step === "analyzing" ? (
        <AnalyzingState
          previewUrl={previewUrl}
          title="작품을 찾고 있어요…"
          supporting="작품의 형태, 색감, 작가·작품 특징을 비교하고 있어요."
        />
      ) : null}

      {step === "searching_similar" ? (
        <AnalyzingState
          previewUrl={previewUrl}
          title="비슷한 작품을 찾고 있어요…"
          supporting="사진에서 보이는 특징과 가까운 작품을 살펴보고 있어요."
        />
      ) : null}

      {step === "matched" ? (
        <MatchedState
          candidate={candidates[0] ?? null}
          title={
            matchSource === "image_label"
              ? IMAGE_LABEL_CATALOG_TITLE
              : "이 작품이 맞나요?"
          }
          onConfirm={(id) => confirmArtwork(id)}
          onAskDocent={(id) => confirmArtwork(id, true)}
          onShowOthers={() => setStep("uncertain")}
        />
      ) : null}

      {step === "uncertain" ? (
        <UncertainState
          candidates={candidates}
          onSelect={(id) => confirmArtwork(id)}
          onChooseAnother={resetScan}
        />
      ) : null}

      {step === "no_match" ? (
        <AskSimilarState
          onSearchSimilar={() => {
            void startSimilarSearch();
          }}
          onShowVisual={() => {
            setSimilarSearchEmpty(false);
            void startVisualExplanation();
          }}
          onChooseAnother={resetScan}
        />
      ) : null}

      {step === "label_found" ? (
        <LabelFoundState
          artist={userArtistInput}
          title={userTitleInput}
          onConfirm={() => {
            setLabelInfoMode(true);
            setMetadataSource("image_label");
            setStep("visual");
            void startFollowUp("image_label");
          }}
          onEdit={() => {
            setLabelInfoMode(true);
            setMetadataSource("image_label");
            setStep("visual");
          }}
          onChooseAnother={resetScan}
        />
      ) : null}

      {step === "similar_found" ? (
        <SimilarFoundState
          similarArtworks={similarArtworks}
          onShowVisual={() => {
            setSimilarSearchEmpty(false);
            void startVisualExplanation();
          }}
          onChooseAnother={resetScan}
        />
      ) : null}

      {step === "visual" ? (
        <VisualExplanationState
          analysis={analysis}
          similarSearchEmpty={similarSearchEmpty}
          visualExplanation={visualExplanation}
          visualLoading={visualLoading}
          showVisualExplanation={!labelInfoMode}
          catalogMatchTitle={
            labelInfoMode ? IMAGE_LABEL_CATALOG_TITLE : CATALOG_MATCH_TITLE
          }
          submittedInfoTitle={
            labelInfoMode ? "사진에서 읽은 정보" : USER_PROVIDED_INFO_TITLE
          }
          userArtist={userArtistInput}
          userTitle={userTitleInput}
          onUserArtistChange={setUserArtistInput}
          onUserTitleChange={setUserTitleInput}
          submittedUserArtist={submittedUserArtist}
          submittedUserTitle={submittedUserTitle}
          followUp={followUp}
          catalogMatch={catalogMatch}
          followUpLoading={followUpLoading}
          followUpError={followUpError}
          onRequestFollowUp={() => {
            void startFollowUp(labelInfoMode ? "image_label" : undefined);
          }}
          saveState={saveState}
          saveError={saveError}
          onAddToCollection={addPersonalFindToCollection}
          onChooseAnother={resetScan}
        />
      ) : null}

      {step === "error" ? (
        <ErrorState
          onRetry={() => {
            void startSearch();
          }}
          onChooseAnother={resetScan}
        />
      ) : null}
    </div>
  );
}

function HiddenFileInputs({
  cameraId,
  galleryId,
  cameraRef,
  galleryRef,
  onChange,
}: {
  cameraId: string;
  galleryId: string;
  cameraRef: RefObject<HTMLInputElement | null>;
  galleryRef: RefObject<HTMLInputElement | null>;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <>
      <input
        id={cameraId}
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={onChange}
      />
      <input
        id={galleryId}
        ref={galleryRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={onChange}
      />
    </>
  );
}

function IdleState({
  cameraInputId,
  galleryInputId,
  error,
}: {
  cameraInputId: string;
  galleryInputId: string;
  error: string | null;
}) {
  return (
    <>
      <header>
        <h1 className="break-keep font-serif text-[1.65rem] leading-[1.3] tracking-[-0.01em]">
          작품을 찾아볼까요?
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
          작품 사진을 찍거나 업로드하면 비슷한 작품을 찾아드려요.
        </p>
      </header>

      <div className="mt-5 flex h-44 w-full flex-col items-center justify-center border border-dashed border-foreground/15 bg-[hsl(var(--card))]">
        <span className="px-8 text-center text-[13px] text-muted-foreground">
          작품 사진
        </span>
      </div>

      <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
        AI가 작품을 잘못 식별할 수 있어요. 결과를 직접 확인해 주세요.
      </p>

      {error ? (
        <p className="mt-2.5 text-[13px] text-foreground/80" role="alert">
          {error}
        </p>
      ) : null}

      <label
        htmlFor={cameraInputId}
        className="btn-primary mt-5 cursor-pointer"
      >
        사진 찍기
      </label>
      <label
        htmlFor={galleryInputId}
        className="btn-secondary mt-2 cursor-pointer"
      >
        사진 업로드
      </label>
    </>
  );
}

function PreviewState({
  previewUrl,
  error,
  onSearch,
  onChooseAnother,
  onPreviewError,
}: {
  previewUrl: string;
  error: string | null;
  onSearch: () => void;
  onChooseAnother: () => void;
  onPreviewError: () => void;
}) {
  return (
    <>
      <header>
        <h1 className="break-keep font-serif text-[1.65rem] leading-[1.3] tracking-[-0.01em]">이 사진으로 찾을까요?</h1>
      </header>

      <div className="mt-5 overflow-hidden bg-[hsl(36_22%_92%)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={previewUrl}
          alt="선택한 작품 사진 미리보기"
          className="mx-auto max-h-[18rem] w-full object-contain"
          onError={onPreviewError}
        />
      </div>

      {error ? (
        <p className="mt-3 text-[13px] text-foreground/80" role="alert">
          {error}
        </p>
      ) : null}

      <button
        type="button"
        onClick={onSearch}
        className="btn-primary mt-5"
      >
        이 사진으로 찾기
      </button>
      <button
        type="button"
        onClick={onChooseAnother}
        className="btn-ghost mt-1"
      >
        다시 선택
      </button>
    </>
  );
}

function AnalyzingState({
  previewUrl,
  title,
  supporting,
}: {
  previewUrl: string | null;
  title: string;
  supporting: string;
}) {
  return (
    <div className="pt-6">
      {previewUrl ? (
        <div className="relative mb-5 h-[5.5rem] w-[4.25rem] overflow-hidden bg-[hsl(36_22%_92%)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="찾고 있는 작품 사진"
            className="h-full w-full object-cover"
          />
        </div>
      ) : null}
      <p className="break-keep font-serif text-[1.65rem] leading-[1.3] tracking-[-0.01em]">
        {title}
      </p>
      <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
        {supporting}
      </p>
    </div>
  );
}

function MatchedState({
  candidate,
  title,
  onConfirm,
  onAskDocent,
  onShowOthers,
}: {
  candidate: ArtworkIdentifyCandidate | null;
  title: string;
  onConfirm: (id: string) => void;
  onAskDocent: (id: string) => void;
  onShowOthers: () => void;
}) {
  if (!candidate) {
    return null;
  }

  return (
    <>
      <header>
        <h1 className="break-keep font-serif text-[1.65rem] leading-[1.3] tracking-[-0.01em]">
          {title}
        </h1>
      </header>

      <CandidateCard artwork={candidate} featured />

      <button
        type="button"
        onClick={() => onConfirm(candidate.id)}
        className="btn-primary mt-4"
      >
        네, 이 작품이에요
      </button>
      <button
        type="button"
        onClick={() => onAskDocent(candidate.id)}
        className="btn-secondary mt-2"
      >
        AI 도슨트에게 질문하기
      </button>
      <button
        type="button"
        onClick={onShowOthers}
        className="btn-ghost mt-1"
      >
        다른 후보 보기
      </button>
    </>
  );
}

function UncertainState({
  candidates,
  onSelect,
  onChooseAnother,
}: {
  candidates: ArtworkIdentifyCandidate[];
  onSelect: (id: string) => void;
  onChooseAnother: () => void;
}) {
  return (
    <>
      <header>
        <h1 className="break-keep font-serif text-[1.65rem] leading-[1.3] tracking-[-0.01em]">
          {IDENTIFY_CANDIDATES_TITLE}
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
          {IDENTIFY_CANDIDATES_SUPPORTING}
        </p>
      </header>

      <ul className="mt-4 space-y-4">
        {candidates.map((artwork) => (
          <li key={artwork.id}>
            <button
              type="button"
              onClick={() => onSelect(artwork.id)}
              className="w-full text-left"
            >
              <p className="mb-1.5 text-[11px] tracking-wide text-muted-foreground">
                {IDENTIFY_CANDIDATE_BADGE}
              </p>
              <CandidateCard artwork={artwork} />
              <span className="mt-2 inline-block text-[13px] tracking-wide text-foreground/80">
                이 작품 선택
              </span>
            </button>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={onChooseAnother}
        className="btn-ghost mt-4"
      >
        다른 사진으로 다시 찾기
      </button>
    </>
  );
}

function AskSimilarState({
  onSearchSimilar,
  onShowVisual,
  onChooseAnother,
}: {
  onSearchSimilar: () => void;
  onShowVisual: () => void;
  onChooseAnother: () => void;
}) {
  return (
    <>
      <header>
        <h1 className="break-keep font-serif text-[1.65rem] leading-[1.3] tracking-[-0.01em]">
          {NO_MATCH_FALLBACK}
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
          {ASK_SIMILAR_PROMPT}
        </p>
      </header>

      <button type="button" onClick={onSearchSimilar} className="btn-primary mt-5">
        {ASK_SIMILAR_ACTION}
      </button>
      <button type="button" onClick={onShowVisual} className="btn-secondary mt-2">
        {ASK_VISUAL_ACTION}
      </button>
      <button type="button" onClick={onChooseAnother} className="btn-ghost mt-1">
        다른 사진으로 다시 찾기
      </button>
    </>
  );
}

function SimilarFoundState({
  similarArtworks,
  onShowVisual,
  onChooseAnother,
}: {
  similarArtworks: ArtworkSimilarWork[];
  onShowVisual: () => void;
  onChooseAnother: () => void;
}) {
  return (
    <>
      <header>
        <h1 className="break-keep font-serif text-[1.65rem] leading-[1.3] tracking-[-0.01em]">
          {SIMILAR_WORKS_TITLE}
        </h1>
      </header>

      <ul className="mt-4 space-y-3">
        {similarArtworks.map((artwork) => (
          <li key={artwork.id}>
            <article>
              <p className="mb-1.5 text-[11px] tracking-wide text-muted-foreground">
                {SIMILAR_WORK_BADGE}
              </p>
              <CandidateCard artwork={artwork} />
              {artwork.similarReason ? (
                <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
                  {artwork.similarReason}
                </p>
              ) : null}
              <Link
                href={`/artwork/${artwork.id}`}
                className="mt-2 inline-block text-[13px] tracking-wide text-foreground/80"
              >
                {SIMILAR_WORK_ACTION}
              </Link>
            </article>
          </li>
        ))}
      </ul>

      <button type="button" onClick={onShowVisual} className="btn-secondary mt-5">
        {ASK_VISUAL_ACTION}
      </button>
      <button type="button" onClick={onChooseAnother} className="btn-ghost mt-1">
        다른 사진으로 다시 찾기
      </button>
    </>
  );
}

function LabelFoundState({
  artist,
  title,
  onConfirm,
  onEdit,
  onChooseAnother,
}: {
  artist: string;
  title: string;
  onConfirm: () => void;
  onEdit: () => void;
  onChooseAnother: () => void;
}) {
  const line = formatUserProvidedLine(artist, title);

  return (
    <>
      <header>
        <h1 className="break-keep font-serif text-[1.65rem] leading-[1.3] tracking-[-0.01em]">
          {IMAGE_LABEL_FOUND_TITLE}
        </h1>
      </header>

      {line ? (
        <p className="mt-5 break-keep font-serif text-[1.15rem] leading-snug">
          {line}
        </p>
      ) : null}

      <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
        {IMAGE_LABEL_CONFIRM_COPY}
      </p>

      <button type="button" onClick={onConfirm} className="btn-primary mt-5">
        {IMAGE_LABEL_CONFIRM_ACTION}
      </button>
      <button type="button" onClick={onEdit} className="btn-secondary mt-2">
        {IMAGE_LABEL_EDIT_ACTION}
      </button>
      <button type="button" onClick={onChooseAnother} className="btn-ghost mt-1">
        다른 사진으로 다시 찾기
      </button>
    </>
  );
}

function VisualExplanationState({
  analysis,
  similarSearchEmpty,
  visualExplanation,
  visualLoading,
  showVisualExplanation,
  catalogMatchTitle,
  submittedInfoTitle,
  userArtist,
  userTitle,
  onUserArtistChange,
  onUserTitleChange,
  submittedUserArtist,
  submittedUserTitle,
  followUp,
  catalogMatch,
  followUpLoading,
  followUpError,
  onRequestFollowUp,
  saveState,
  saveError,
  onAddToCollection,
  onChooseAnother,
}: {
  analysis: ArtworkIdentifyAnalysis | null;
  similarSearchEmpty: boolean;
  visualExplanation: NoMatchVisualExplanation | null;
  visualLoading: boolean;
  showVisualExplanation: boolean;
  catalogMatchTitle: string;
  submittedInfoTitle: string;
  userArtist: string;
  userTitle: string;
  onUserArtistChange: (value: string) => void;
  onUserTitleChange: (value: string) => void;
  submittedUserArtist: string | null;
  submittedUserTitle: string | null;
  followUp: NoMatchFollowUpExplanation | null;
  catalogMatch: NoMatchCatalogMatch | null;
  followUpLoading: boolean;
  followUpError: string | null;
  onRequestFollowUp: () => void;
  saveState: PersonalSaveState;
  saveError: string | null;
  onAddToCollection: (collection: UserCollection) => Promise<void>;
  onChooseAnother: () => void;
}) {
  const explanation =
    visualExplanation ??
    (analysis && !visualLoading && showVisualExplanation
      ? buildNoMatchVisualFallback(analysis)
      : null);
  const visualRows =
    showVisualExplanation && explanation
      ? noMatchVisualSectionRows(explanation)
      : [];
  const followUpRows = followUp ? noMatchFollowUpSectionRows(followUp) : [];
  const submittedLine = formatUserProvidedLine(
    submittedUserArtist,
    submittedUserTitle,
  );
  const canSubmitFollowUp = Boolean(userArtist.trim() || userTitle.trim());
  const followUpDone = Boolean(followUp);
  const showForm = !followUpDone && !followUpLoading;

  return (
    <>
      {similarSearchEmpty ? (
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          {NO_SIMILAR_FALLBACK}
        </p>
      ) : null}

      {showVisualExplanation ? (
        <>
          <header className={similarSearchEmpty ? "mt-4" : undefined}>
            <h1 className="break-keep font-serif text-[1.65rem] leading-[1.3] tracking-[-0.01em]">
              {VISUAL_EXPLANATION_TITLE}
            </h1>
          </header>

          {visualLoading && visualRows.length === 0 ? (
            <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
              {VISUAL_EXPLANATION_LOADING}
            </p>
          ) : visualRows.length > 0 ? (
            <ExplanationSections rows={visualRows} />
          ) : (
            <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
              사진에서 확인할 수 있는 단서가 충분하지 않아 설명을 덧붙이기 어려워요.
            </p>
          )}

          {visualRows.length > 0 ? (
            <p className="mt-4 text-[12px] leading-relaxed text-muted-foreground">
              {VISUAL_EXPLANATION_DISCLAIMER}
            </p>
          ) : null}
        </>
      ) : followUpLoading ? (
        <header>
          <h1 className="break-keep font-serif text-[1.65rem] leading-[1.3] tracking-[-0.01em]">
            {ASK_ARTWORK_FOLLOWUP_LOADING}
          </h1>
        </header>
      ) : followUpDone ? null : (
        <header>
          <h1 className="break-keep font-serif text-[1.65rem] leading-[1.3] tracking-[-0.01em]">
            {ASK_ARTWORK_INFO_TITLE}
          </h1>
        </header>
      )}

      {showForm && (showVisualExplanation ? visualRows.length > 0 : true) ? (
        <section className={showVisualExplanation ? "mt-6" : "mt-5"}>
          {showVisualExplanation ? (
            <>
              <h2 className="break-keep font-serif text-[1.15rem] leading-snug">
                {ASK_ARTWORK_INFO_TITLE}
              </h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                {ASK_ARTWORK_INFO_COPY}
              </p>
            </>
          ) : (
            <p className="text-[13px] leading-relaxed text-muted-foreground">
              {ASK_ARTWORK_INFO_COPY}
            </p>
          )}
          <ArtworkInfoFields
            userArtist={userArtist}
            userTitle={userTitle}
            onUserArtistChange={onUserArtistChange}
            onUserTitleChange={onUserTitleChange}
            disabled={visualLoading || followUpLoading}
          />
          {followUpError ? (
            <p className="mt-2 text-[13px] text-foreground/80" role="alert">
              {followUpError}
            </p>
          ) : null}
          <button
            type="button"
            onClick={onRequestFollowUp}
            disabled={visualLoading || followUpLoading || !canSubmitFollowUp}
            className="btn-secondary mt-3"
          >
            {followUpLoading
              ? ASK_ARTWORK_FOLLOWUP_LOADING
              : ASK_ARTWORK_FOLLOWUP_ACTION}
          </button>
        </section>
      ) : null}

      {submittedLine ? (
        <section className="mt-6">
          <h2 className="text-[11px] tracking-wide text-muted-foreground">
            {submittedInfoTitle}
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-foreground/85">
            {submittedLine}
          </p>
        </section>
      ) : null}

      {catalogMatch ? (
        <section className="mt-5">
          <h2 className="break-keep font-serif text-[1.05rem] leading-snug">
            {catalogMatchTitle}
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-foreground/85">
            {catalogMatch.title} · {catalogMatch.artist}
          </p>
          <Link
            href={`/artwork/${catalogMatch.id}`}
            className="mt-2 inline-block text-[13px] tracking-wide text-foreground/80"
          >
            {CATALOG_MATCH_ACTION}
          </Link>
        </section>
      ) : null}

      {followUpLoading && !followUp && showVisualExplanation ? (
        <p className="mt-5 text-[13px] leading-relaxed text-muted-foreground">
          {ASK_ARTWORK_FOLLOWUP_LOADING}
        </p>
      ) : null}

      {followUpRows.length > 0 ? (
        <ExplanationSections rows={followUpRows} />
      ) : null}

      {showVisualExplanation || followUpDone || showForm ? (
      <section className="mt-6">
        <h2 className="break-keep font-serif text-[1.15rem] leading-snug">
          {SAVE_PERSONAL_PROMPT}
        </h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
          {SAVE_PERSONAL_COPY}
        </p>
        {saveError ? (
          <p className="mt-2 text-[13px] text-foreground/80" role="alert">
            {saveError}
          </p>
        ) : null}
        {saveState === "saved" ? (
          <p className="mt-3 text-[13px] leading-relaxed text-foreground/80">
            컬렉션에 저장했어요.
          </p>
        ) : null}
        <AddToCollectionButton
          label={saveState === "saving" ? "저장하는 중..." : SAVE_PERSONAL_ACTION}
          buttonClassName="btn-primary mt-4"
          disabled={saveState === "saving"}
          onAddToCollection={onAddToCollection}
        />
        {saveState === "saved" ? (
          <Link href="/collections" className="btn-secondary mt-2">
            컬렉션 보기
          </Link>
        ) : null}
      </section>
      ) : null}

      <button type="button" onClick={onChooseAnother} className="btn-ghost mt-2">
        다른 사진으로 다시 찾기
      </button>
    </>
  );
}

function ArtworkInfoFields({
  userArtist,
  userTitle,
  onUserArtistChange,
  onUserTitleChange,
  disabled,
}: {
  userArtist: string;
  userTitle: string;
  onUserArtistChange: (value: string) => void;
  onUserTitleChange: (value: string) => void;
  disabled: boolean;
}) {
  return (
    <div className="mt-3 space-y-2.5">
      <label className="block">
        <span className="text-[11px] tracking-wide text-muted-foreground">
          {ASK_ARTWORK_ARTIST_LABEL}
        </span>
        <input
          type="text"
          value={userArtist}
          onChange={(event) => onUserArtistChange(event.target.value)}
          placeholder={ASK_ARTWORK_ARTIST_PLACEHOLDER}
          autoComplete="off"
          disabled={disabled}
          className="mt-1 h-9 w-full border border-foreground/12 bg-transparent px-3 text-[13px] outline-none placeholder:text-muted-foreground focus:border-foreground/40"
        />
      </label>
      <label className="block">
        <span className="text-[11px] tracking-wide text-muted-foreground">
          {ASK_ARTWORK_TITLE_LABEL}
        </span>
        <input
          type="text"
          value={userTitle}
          onChange={(event) => onUserTitleChange(event.target.value)}
          placeholder={ASK_ARTWORK_TITLE_PLACEHOLDER}
          autoComplete="off"
          disabled={disabled}
          className="mt-1 h-9 w-full border border-foreground/12 bg-transparent px-3 text-[13px] outline-none placeholder:text-muted-foreground focus:border-foreground/40"
        />
      </label>
    </div>
  );
}

function ExplanationSections({
  rows,
}: {
  rows: Array<{ label: string; value: string }>;
}) {
  return (
    <section className="mt-5">
      <dl className="space-y-3.5">
        {rows.map((row) => (
          <div key={row.label}>
            <dt className="text-[11px] tracking-wide text-muted-foreground">
              {row.label}
            </dt>
            <dd className="mt-1 text-[13px] leading-relaxed text-foreground/85">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function ErrorState({
  onRetry,
  onChooseAnother,
}: {
  onRetry: () => void;
  onChooseAnother: () => void;
}) {
  return (
    <>
      <header>
        <h1 className="break-keep font-serif text-[1.65rem] leading-[1.3] tracking-[-0.01em]">
          {IDENTIFY_ERROR_MESSAGE}
        </h1>
      </header>

      <button
        type="button"
        onClick={onRetry}
        className="btn-primary mt-5"
      >
        다시 시도
      </button>
      <Link
        href="/explore"
        className="btn-secondary mt-2"
      >
        작품 탐색하기
      </Link>
      <button
        type="button"
        onClick={onChooseAnother}
        className="btn-ghost mt-1"
      >
        다른 사진으로 다시 찾기
      </button>
    </>
  );
}

function CandidateCard({
  artwork,
  featured = false,
}: {
  artwork: ArtworkIdentifyCandidate;
  featured?: boolean;
}) {
  const year = artworkYearLabel(artwork);
  const museum = artworkMuseumName(artwork);

  if (!featured) {
    return (
      <article className="flex min-h-[5.25rem] gap-3">
        <div className="relative h-[5.25rem] w-[4rem] shrink-0 overflow-hidden bg-[hsl(36_22%_92%)]">
          <ArtworkImage
            key={`${artwork.id}:${artwork.image_url ?? ""}`}
            imageUrls={getArtworkImageUrls(artwork, "card")}
            fallbackLabel={artworkDisplayTitle(artwork)}
            alt={artworkImageAlt(artwork)}
            sizes="64px"
            className="object-cover"
            displaySize="card"
            debugArtwork={{
              id: artwork.id,
              title: artworkDisplayTitle(artwork),
              source: artwork.external_source,
            }}
          />
        </div>
        <div className="min-w-0 flex-1 py-0.5">
          <h2 className="line-clamp-2 break-keep font-serif text-[1.05rem] leading-snug">
            {artworkDisplayTitle(artwork)}
          </h2>
          <p className="mt-1 truncate text-[12px] text-muted-foreground">
            {artworkDisplayArtist(artwork)}
            {year ? ` · ${year}` : ""}
          </p>
          {museum ? (
            <p className="mt-0.5 truncate text-[12px] text-muted-foreground">{museum}</p>
          ) : null}
        </div>
      </article>
    );
  }

  return (
    <article className="mt-5">
      <div className="relative aspect-[4/5] max-h-[22rem] overflow-hidden bg-[hsl(36_22%_92%)]">
        <ArtworkImage
          key={`${artwork.id}:${artwork.image_url ?? ""}`}
          imageUrls={getArtworkImageUrls(artwork, "hero")}
          fallbackLabel={artworkDisplayTitle(artwork)}
          alt={artworkImageAlt(artwork)}
          sizes="(max-width: 480px) 100vw, 480px"
          className="object-cover"
          priority
          displaySize="hero"
          debugArtwork={{
            id: artwork.id,
            title: artworkDisplayTitle(artwork),
            source: artwork.external_source,
          }}
        />
      </div>
      <div className="pt-3">
        <h2 className="break-keep font-serif text-[1.1rem] leading-snug">
          {artworkDisplayTitle(artwork)}
        </h2>
        <p className="mt-1 text-[13px] text-muted-foreground">
          {artworkDisplayArtist(artwork)}
          {year ? ` · ${year}` : ""}
        </p>
        {museum ? (
          <p className="mt-0.5 truncate text-[12px] text-muted-foreground">{museum}</p>
        ) : null}
      </div>
    </article>
  );
}

function scanVisualExplanationRows(
  analysis: ArtworkIdentifyAnalysis,
): Array<{ label: string; value: string }> {
  const reading = {
    ...EMPTY_VISUAL_READING,
    ...analysis.visualReading,
  };
  const visual = analysis.objectVisual;
  const rows: Array<{ label: string; value: string }> = [];

  pushVisualRow(
    rows,
    "형태",
    firstVisualText(
      visual?.bodyShape,
      visual?.neckShape,
      visual?.rimShape,
      visual?.baseShape,
      reading.composition,
    ),
    "like",
  );
  pushVisualRow(
    rows,
    "색감",
    firstVisualText(reading.colors, visual?.dominantColor),
    "like",
  );
  pushVisualRow(
    rows,
    "재료/표면",
    firstVisualText(
      joinVisualText(visual?.material, visual?.surface),
      /유약|질감|표면|자기|도자|캔버스|유화/.test(reading.technique ?? "")
        ? reading.technique
        : null,
    ),
    "like",
  );
  pushVisualRow(rows, "표현 방식", firstVisualText(reading.technique), "trait");
  pushVisualRow(
    rows,
    "미술적 특징",
    firstVisualText(reading.artisticTraits, analysis.visualFeatures[0]),
    "trait",
  );

  if (rows.length === 0) {
    for (const feature of (analysis.visualFeatures ?? []).slice(0, 5)) {
      const value = hedgeObservation(feature);
      if (value) {
        rows.push({ label: "보이는 특징", value });
      }
    }
  }

  return rows;
}

function pushVisualRow(
  rows: Array<{ label: string; value: string }>,
  label: string,
  value: string | null,
  kind: "like" | "trait",
) {
  if (!value) {
    return;
  }
  rows.push({
    label,
    value: kind === "trait" ? hedgeTrait(value) : hedgeLike(value),
  });
}

function firstVisualText(
  ...values: Array<string | null | undefined>
): string | null {
  for (const value of values) {
    const trimmed = value?.trim();
    if (trimmed) {
      return trimmed;
    }
  }
  return null;
}

function joinVisualText(
  ...values: Array<string | null | undefined>
): string | null {
  const parts = values
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value));
  return parts.length > 0 ? parts.join(" · ") : null;
}

function hedgeLike(value: string): string {
  const trimmed = stripVisualPeriod(value);
  if (!trimmed) {
    return "";
  }
  if (/(보여요|보입니다|듯해요|같아요|처럼|느껴져요)/.test(trimmed)) {
    return trimmed;
  }
  return `${trimmed}처럼 보여요`;
}

function hedgeTrait(value: string): string {
  const trimmed = stripVisualPeriod(value);
  if (!trimmed) {
    return "";
  }
  if (/(보여요|보입니다|듯해요|같아요|처럼|느껴져요|특징이 보여요)/.test(trimmed)) {
    return trimmed;
  }
  return `${trimmed}의 특징이 보여요`;
}

function stripVisualPeriod(value: string): string {
  return value.trim().replace(/[.。]+$/u, "");
}
