import { TasteStarterFallback } from "@/components/TasteStarterFallback";
import { TasteStarterScreen } from "@/components/TasteStarterScreen";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "취향 찾아보기",
  description: "마음에 드는 작품을 골라 추천을 시작해보세요.",
};

export default function OnboardingTastePage() {
  return (
    <Suspense fallback={<TasteStarterFallback />}>
      <TasteStarterScreen entry="onboarding" />
    </Suspense>
  );
}
