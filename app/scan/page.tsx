import { ScanView } from "@/components/ScanView";
import { DemoScanView } from "@/components/demo/frozen-screens";
import { DemoScreen } from "@/components/demo/DemoScreen";
import {
  SCAN_CAMERA_BUTTON_CLASS,
  SCAN_UPLOAD_BUTTON_CLASS,
} from "@/lib/device-permissions";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "작품 찾기",
  description: "작품 사진을 찍거나 업로드하면 비슷한 작품을 찾아드립니다.",
};

export default function ScanPage() {
  return (
    <Suspense fallback={<ScanFallback />}>
      <DemoScreen demo={<DemoScanView />} app={<ScanView />} />
    </Suspense>
  );
}

function ScanFallback() {
  return (
    <div className="page-screen">
      <header>
        <h1 className="type-page-title break-keep">
          작품을 찾아볼까요?
        </h1>
        <p className="type-support mt-1.5 text-muted-foreground">
          작품 사진을 찍거나 업로드하면 비슷한 작품을 찾아드려요.
        </p>
      </header>
      <div className="mt-8 flex h-72 w-full flex-col items-center justify-center bg-[hsl(36_22%_93%)]">
        <span className="px-8 text-center text-[13px] text-muted-foreground">
          작품 사진
        </span>
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
        AI가 작품을 잘못 식별할 수 있어요. 결과를 직접 확인해 주세요.
      </p>
      <button type="button" className={SCAN_CAMERA_BUTTON_CLASS}>
        사진 찍기
      </button>
      <button type="button" className={SCAN_UPLOAD_BUTTON_CLASS}>
        사진 업로드
      </button>
    </div>
  );
}
