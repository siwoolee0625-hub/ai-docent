// FROZEN WANTED DEMO — do not modify unless explicitly requested
import { DemoOnboardingView } from "@/components/demo/DemoOnboardingView";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "체험하기",
  description: "로그인 없이 AI Docent의 작품 탐색과 AI 도슨트를 체험해보세요.",
};

export default function DemoPage() {
  return <DemoOnboardingView />;
}
