import { cn } from "@/lib/utils";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
  /** Normal app titles. Omitted calls keep the serif title used by the frozen demo. */
  sans?: boolean;
};

export function PageHeader({
  eyebrow,
  title,
  description,
  className,
  sans = false,
}: PageHeaderProps) {
  return (
    <header className={className}>
      {eyebrow ? (
        <p
          className={
            sans
              ? "type-label text-muted-foreground"
              : "text-[10px] tracking-[0.28em] text-muted-foreground"
          }
        >
          {eyebrow}
        </p>
      ) : null}
      <h1
        className={cn(
          "break-keep",
          sans
            ? "type-page-title"
            : "font-serif text-[1.65rem] leading-[1.3] tracking-[-0.01em]",
          eyebrow ? "mt-1.5" : null,
        )}
      >
        {title}
      </h1>
      {description ? (
        <p
          className={cn(
            "mt-1.5 max-w-[21rem] text-muted-foreground",
            sans ? "type-support" : "text-[13px] leading-relaxed",
          )}
        >
          {description}
        </p>
      ) : null}
    </header>
  );
}
