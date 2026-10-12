import { CollectionsView } from "@/components/CollectionsView";
import { DemoCollectionsView } from "@/components/demo/DemoCollectionsView";
import { DemoScreen } from "@/components/demo/DemoScreen";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "컬렉션",
};

export default function CollectionsPage() {
  return <DemoScreen demo={<DemoCollectionsView />} app={<CollectionsView />} />;
}
