import { DemoScreen } from "@/components/demo/DemoScreen";
import { DemoHomeView } from "@/components/demo/DemoHomeView";
import { HomeView } from "@/components/HomeView";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "홈",
  description: "작품을 찾고, 탐색하고, 취향에 맞는 작품을 만나보세요.",
};

export default function HomePage() {
  return <DemoScreen demo={<DemoHomeView />} app={<HomeView />} />;
}
