"use client";

import { AccountDeleteDialog } from "@/components/AccountDeleteDialog";
import { LogoutButton } from "@/components/logout-button";
import { PageHeader } from "@/components/PageHeader";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export function SettingsView({ email }: { email: string }) {
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <div className="page-screen">
      <header className="flex min-h-11 items-center py-1.5">
        <Link
          href="/home"
          className="app-back-control text-xs tracking-wide text-muted-foreground hover:text-foreground"
        >
          뒤로
        </Link>
      </header>

      <PageHeader sans title="설정" />

      <section className="mt-8">
        <h2 className="font-medium text-[1.1rem] leading-snug">
          계정
        </h2>
        <div className="mt-3 border-t border-border/70">
          <div className="flex min-h-11 min-w-0 items-center justify-between gap-4 border-b border-border/70 py-2.5">
            <p className="shrink-0 text-[12px] tracking-wide text-muted-foreground">
              이메일
            </p>
            <p className="min-w-0 break-all text-right text-[13px] leading-relaxed">
              {email || "로그인된 계정"}
            </p>
          </div>
          <div className="flex min-h-11 items-center border-b border-border/70 py-1">
            <LogoutButton className="min-h-11 px-0 text-[13px]" />
          </div>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-medium text-[1.1rem] leading-snug">
          취향
        </h2>
        <ul className="mt-3 border-t border-border/70">
          <li className="border-b border-border/70">
            <Link
              href="/taste/starter"
              className="flex min-h-11 min-w-0 items-center justify-between gap-3 py-2.5"
            >
              <span className="min-w-0 break-keep text-[13px] tracking-wide">
                내 취향 관리
              </span>
              <ChevronRight
                className="h-4 w-4 shrink-0 text-muted-foreground"
                strokeWidth={1.5}
              />
            </Link>
          </li>
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="font-medium text-[1.1rem] leading-snug">
          앱 정보
        </h2>
        <ul className="mt-3 border-t border-border/70">
          <li className="border-b border-border/70">
            <Link
              href="/privacy"
              className="flex min-h-11 min-w-0 items-center justify-between gap-3 py-2.5"
            >
              <span className="min-w-0 break-keep text-[13px] tracking-wide">
                개인정보처리방침
              </span>
              <ChevronRight
                className="h-4 w-4 shrink-0 text-muted-foreground"
                strokeWidth={1.5}
              />
            </Link>
          </li>
          <li className="border-b border-border/70">
            <Link
              href="/privacy#ai-guide"
              className="flex min-h-11 min-w-0 items-center justify-between gap-3 py-2.5"
            >
              <span className="min-w-0 break-keep text-[13px] tracking-wide">
                AI 안내 / 출처 안내
              </span>
              <ChevronRight
                className="h-4 w-4 shrink-0 text-muted-foreground"
                strokeWidth={1.5}
              />
            </Link>
          </li>
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="font-medium text-[1.1rem] leading-snug">
          계정 관리
        </h2>
        <div className="mt-3 border-t border-border/70">
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="flex min-h-11 w-full items-center justify-between gap-3 border-b border-border/70 py-2.5 text-left"
          >
            <span className="min-w-0 break-keep text-[13px] tracking-wide text-foreground/70">
              계정 삭제
            </span>
          </button>
        </div>
      </section>

      <AccountDeleteDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
      />
    </div>
  );
}
