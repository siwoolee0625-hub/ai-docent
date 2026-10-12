"use client";

import { cn } from "@/lib/utils";

export type EditorialTab<T extends string> = {
  id: T;
  label: string;
};

type EditorialTabsProps<T extends string> = {
  tabs: readonly EditorialTab<T>[];
  value: T;
  onChange: (id: T) => void;
  idPrefix: string;
  className?: string;
};

export function EditorialTabs<T extends string>({
  tabs,
  value,
  onChange,
  idPrefix,
  className,
}: EditorialTabsProps<T>) {
  return (
    <div
      role="tablist"
      className={cn("flex w-full min-w-0 border-b border-border/80", className)}
    >
      {tabs.map((tab) => {
        const selected = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`${idPrefix}-${tab.id}`}
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            className={cn(
              "relative min-h-11 min-w-0 flex-1 px-0.5 py-2.5 text-center text-[13px] leading-none tracking-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
              selected ? "text-brand" : "text-muted-foreground",
            )}
            onClick={() => onChange(tab.id)}
          >
            <span className="block truncate break-keep">{tab.label}</span>
            <span
              className={cn(
                "absolute inset-x-1.5 -bottom-px h-px bg-brand transition-opacity",
                selected ? "opacity-100" : "opacity-0",
              )}
              aria-hidden
            />
          </button>
        );
      })}
    </div>
  );
}
