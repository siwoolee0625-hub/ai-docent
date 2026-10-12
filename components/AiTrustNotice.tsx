"use client";

import { TRUST_NOTICE_KEY } from "@/lib/local-storage";
import { useEffect, useState } from "react";

const NOTICE =
  "AI도 가끔 작품을 잘못 이해할 수 있어요. 신뢰할 수 있는 작품 자료를 바탕으로 설명하지만, 일부 답변에는 오류나 해석의 차이가 있을 수 있습니다. 사실 정보가 궁금하다면 출처를 함께 확인해 주세요.";

export function AiTrustNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const dismissed = window.localStorage.getItem(TRUST_NOTICE_KEY);
    if (dismissed !== "true") {
      setVisible(true);
    }
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <div className="border-b border-border/70 px-5 py-2.5">
      <p className="text-[13px] leading-relaxed text-foreground/75">{NOTICE}</p>
      <button
        type="button"
        className="mt-2 min-h-9 text-xs tracking-wide text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground"
        onClick={() => {
          window.localStorage.setItem(TRUST_NOTICE_KEY, "true");
          setVisible(false);
        }}
      >
        확인했어요
      </button>
    </div>
  );
}
