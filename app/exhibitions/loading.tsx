import { PageHeader } from "@/components/PageHeader";
import {
  ExhibitionPanelLoading,
  ExhibitionsCardSkeletons,
  ExhibitionsTabSkeleton,
} from "@/components/ExhibitionsCardSkeletons";

export default function ExhibitionsLoading() {
  return (
    <div className="page-screen">
      <PageHeader sans
        title="전시"
        description="국내 미술관의 진행 중·예정 전시를 모았어요."
      />
      <ExhibitionsTabSkeleton />
      <ExhibitionPanelLoading label="전시를 불러오는 중..." />
      <ExhibitionsCardSkeletons />
    </div>
  );
}
