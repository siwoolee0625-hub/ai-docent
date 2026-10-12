import { OnboardingView } from "@/components/OnboardingView";
import { loadTasteStarterStatus } from "@/lib/taste-starter.server";
import { io } from "next/cache";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "시작하기",
  description: "AI와 함께, 더 가까워지는 예술의 세계",
};

export default function OnboardingPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#FAF9F6]" />}>
      <OnboardingGate />
    </Suspense>
  );
}

async function OnboardingGate() {
  await io();
  const status = await loadTasteStarterStatus();
  if (status === "completed" || status === "skipped") {
    redirect("/home");
  }

  return <OnboardingView />;
}
