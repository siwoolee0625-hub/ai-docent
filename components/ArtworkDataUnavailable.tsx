type ArtworkDataUnavailableProps = {
  message?: string;
  title?: string;
};

export function ArtworkDataUnavailable({
  message = "작품 자료를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.",
  title = "작품 자료를 불러올 수 없어요",
}: ArtworkDataUnavailableProps) {
  return (
    <div className="page-screen">
      <p className="text-[10px] tracking-[0.28em] text-muted-foreground">
        자료
      </p>
      <h1 className="mt-1.5 type-page-title break-keep">
        {title}
      </h1>
      <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground" role="alert">
        {message}
      </p>
    </div>
  );
}
