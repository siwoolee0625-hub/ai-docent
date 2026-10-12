type TasteCardItem = {
  key: string;
  label: string;
  count: number;
  share?: number | null;
};

type TasteCardProps = {
  title: string;
  items: TasteCardItem[];
  countKind?: "count" | "share";
};

export function TasteCard({
  title,
  items,
  countKind = "count",
}: TasteCardProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section className="mt-8">
    <h2 className="font-medium text-[1.05rem] leading-snug">{title}</h2>
      <ul className="mt-3 divide-y divide-border/70 border-y border-border/70">
        {items.map((item) => (
          <li
            key={item.key}
            className="flex items-baseline justify-between gap-3 py-2.5"
          >
            <p className="min-w-0 text-[1.02rem] leading-snug">
              {item.label}
            </p>
            <p className="shrink-0 text-[12px] tracking-wide text-muted-foreground">
              {countKind === "share" && item.share != null
                ? `저장 작품의 ${item.share}%`
                : `${item.count}점`}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
