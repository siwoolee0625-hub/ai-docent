"use client";

import { Search } from "lucide-react";

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

export function SearchBar({
  value,
  onChange,
  placeholder = "작품, 작가, 사조",
}: SearchBarProps) {
  return (
    <label className="relative block">
      <span className="sr-only">작품 검색</span>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-11 w-full border-b border-border bg-transparent pl-10 pr-3 text-sm outline-none placeholder:text-muted-foreground/80 focus:border-foreground"
      />
    </label>
  );
}