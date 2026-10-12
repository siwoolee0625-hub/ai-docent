"use client";

import { skipTasteStarterAction } from "@/app/taste/actions";
import { hasCompletedOnboarding, markOnboardingComplete } from "@/lib/onboarding";
import { createClient } from "@/lib/supabase/client";
import { isTasteStarterStatus } from "@/lib/taste-starter";
import { ArrowRight, Bookmark, BookOpen, Heart, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

const ONBOARDING_ARTWORK = {
  grandeJatte: {
    src: "/onboarding/sunday-on-la-grande-jatte.jpg",
    alt: "Georges Seurat, A Sunday on La Grande Jatte — 1884",
  },
  waterLilies: {
    src: "/onboarding/water-lilies.jpg",
    alt: "Claude Monet, Water Lilies",
  },
  sunflowers: {
    src: "/onboarding/sunflowers.jpg",
    alt: "Vincent van Gogh, Sunflowers",
  },
  pearlEarring: {
    src: "/onboarding/girl-with-a-pearl-earring.jpg",
    alt: "Johannes Vermeer, Girl with a Pearl Earring",
  },
  cliffWalk: {
    src: "/onboarding/cliff-walk-at-pourville.jpg",
    alt: "Claude Monet, Cliff Walk at Pourville",
  },
} as const;

const SLIDES = [
  {
    id: 0,
    title: (
      <>
        일상의 시선이
        <br />
        작은 전시가 되는 곳
      </>
    ),
    description: (
      <>
        AI와 함께,
        <br />
        더 가까워지는 예술의 세계
      </>
    ),
  },
  {
    id: 1,
    title: (
      <>
        사진 한 장으로
        <br />
        작품을 만나보세요
      </>
    ),
    description: (
      <>
        궁금한 작품을 찍으면
        <br />
        AI가 작품을 찾아주고,
        <br />
        친절하게 설명해드려요.
      </>
    ),
  },
  {
    id: 2,
    title: (
      <>
        나만의 컬렉션을
        <br />
        쌓아보세요
      </>
    ),
    description: (
      <>
        마음에 남은 작품을 저장하고,
        <br />
        언제든 다시 감상할 수 있어요.
      </>
    ),
  },
] as const;

export function OnboardingView() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [current, setCurrent] = useState(0);
  const [userId, setUserId] = useState<string | null>(null);
  const [skipping, setSkipping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function checkOnboarding() {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      if (cancelled) {
        return;
      }

      const id = data.user?.id;
      if (!id) {
        setReady(true);
        return;
      }

      const tasteStatus = data.user?.user_metadata?.taste_starter_status;
      if (isTasteStarterStatus(tasteStatus) || hasCompletedOnboarding(id)) {
        if (isTasteStarterStatus(tasteStatus)) {
          markOnboardingComplete(id);
        }
        router.replace("/home");
        return;
      }

      setUserId(id);
      setReady(true);
    }

    void checkOnboarding();
    return () => {
      cancelled = true;
    };
  }, [router]);

  function continueToTaste() {
    router.push("/onboarding/taste");
  }

  async function skipOnboarding() {
    if (skipping) {
      return;
    }
    setSkipping(true);
    setError(null);
    const result = await skipTasteStarterAction();
    if (!result.ok) {
      setSkipping(false);
      setError(result.error);
      return;
    }
    if (userId) {
      markOnboardingComplete(userId);
    }
    router.replace("/home");
  }

  function next() {
    if (current === SLIDES.length - 1) {
      continueToTaste();
      return;
    }
    setCurrent((prev) => prev + 1);
  }

  if (!ready) {
    return <div className="min-h-dvh bg-[#FAF9F6]" />;
  }

  const slide = SLIDES[current] ?? SLIDES[0];

  return (
    <main className="relative flex min-h-[100dvh] w-full flex-col overflow-hidden bg-[#FAF9F6]">
      <button
        type="button"
        onClick={() => void skipOnboarding()}
        disabled={skipping}
        className="absolute right-6 top-7 z-20 text-[14px] text-[#5F5B55] transition-opacity hover:opacity-60 disabled:opacity-50"
      >
        건너뛰기
      </button>

      <div className="flex flex-1 flex-col px-7 pt-[92px]">
        <div className="relative z-10">
          <h1 className="type-page-title break-keep text-[#282520]">
            {slide.title}
          </h1>
          <div className="type-body mt-2 break-keep text-[#716C65]">
            {slide.description}
          </div>
        </div>

        <div className="relative mt-5 flex flex-1 items-center justify-center">
          {current === 0 ? <IntroVisual /> : null}
          {current === 1 ? <ScanVisual /> : null}
          {current === 2 ? <CollectionVisual /> : null}
        </div>
      </div>

      <div className="relative z-20 px-7 pb-[calc(24px+env(safe-area-inset-bottom))]">
        {error ? (
          <p className="mb-3 text-center text-[13px] leading-relaxed text-[#8A4B3A]" role="alert">
            {error}
          </p>
        ) : null}
        <div className="mb-6 flex items-center justify-center gap-2">
          {SLIDES.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-label={`${index + 1}번째 화면`}
              aria-current={index === current ? "true" : undefined}
              onClick={() => setCurrent(index)}
              className={`h-[4px] rounded-full transition-all ${
                index === current ? "w-7 bg-[#302E29]" : "w-4 bg-[#D9D5CF]"
              }`}
            />
          ))}
        </div>

        {current === 0 ? (
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[15px] tracking-[0.15em] text-[#292620]">
                AI DOCENT
              </p>
              <p className="mt-1 text-[9px] leading-[1.45] tracking-[0.16em] text-[#736E67]">
                A SMALL LOOK,
                <br />A BIGGER WORLD
              </p>
            </div>
            <button
              type="button"
              onClick={next}
              aria-label="다음"
              className="flex h-14 w-14 items-center justify-center rounded-full bg-[#302E29] text-white transition-transform active:scale-95"
            >
              <ArrowRight size={21} strokeWidth={1.5} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={next}
            className="flex h-[58px] w-full items-center justify-center gap-3 rounded-full bg-[#302E29] text-[16px] text-white transition-all active:scale-[0.99]"
          >
            {current === SLIDES.length - 1 ? "취향 찾아보기" : "다음"}
            <ArrowRight size={19} strokeWidth={1.6} />
          </button>
        )}
      </div>
    </main>
  );
}

function IntroVisual() {
  return (
    <div className="absolute inset-x-[-28px] bottom-0 top-0 overflow-hidden">
      <div className="absolute bottom-[4%] left-0 h-[43%] w-full">
        <div className="absolute bottom-0 left-0 h-[44%] w-full bg-gradient-to-t from-[#EFE8DD] to-transparent" />
        <div className="absolute -left-16 bottom-[31%] h-24 w-72 rotate-[-14deg] bg-white/60 blur-2xl" />
        <div className="absolute bottom-[22%] left-[7%] h-[15px] w-[63%] bg-[#D8CBBB] shadow-[0_12px_24px_rgba(90,75,55,0.08)]" />
        <div className="absolute bottom-[13%] left-[38%] h-[52px] w-[19px] skew-x-[-12deg] bg-[#CFC0AE]" />
        <div className="absolute bottom-[23%] right-[-13%] h-[260px] w-[210px] rounded-t-full bg-[#E5DDD2]" />
        <div className="absolute bottom-[23%] right-[-8%] h-[232px] w-[165px] rounded-t-full bg-[#F8F6F1]" />
        <div className="absolute bottom-[35%] right-[3%] h-[105px] w-[74px] overflow-hidden border-[7px] border-[#AD8C63] bg-[#625C4F] shadow-xl">
          <OnboardingArtworkImage
            src={ONBOARDING_ARTWORK.grandeJatte.src}
            alt={ONBOARDING_ARTWORK.grandeJatte.alt}
            className="h-full w-full"
          />
        </div>
        <div className="absolute bottom-[28%] left-[10%] h-28 w-[2px] bg-[#988C76]">
          <span className="absolute -left-5 top-2 h-10 w-7 rotate-[-35deg] rounded-full border-l border-[#9A927C]" />
          <span className="absolute left-0 top-7 h-10 w-7 rotate-[30deg] rounded-full border-r border-[#9A927C]" />
          <span className="absolute -left-6 top-12 h-10 w-8 rotate-[-35deg] rounded-full border-l border-[#9A927C]" />
        </div>
      </div>
    </div>
  );
}

function ScanVisual() {
  return (
    <div className="relative flex h-full w-full items-center justify-center pb-7">
      <div className="relative mt-8 h-[min(410px,52vh)] w-[245px] rounded-[34px] border-[7px] border-[#292824] bg-[#242321] shadow-[0_18px_50px_rgba(55,48,40,0.18)]">
        <div className="absolute inset-[6px] overflow-hidden rounded-[24px] bg-[#D5D0C8]">
          <OnboardingArtworkImage
            src={ONBOARDING_ARTWORK.waterLilies.src}
            alt={ONBOARDING_ARTWORK.waterLilies.alt}
            className="h-full w-full"
          />
          <div className="absolute inset-0 bg-black/10" />
          <ScannerCorner className="left-5 top-9 border-l border-t" />
          <ScannerCorner className="right-5 top-9 border-r border-t" />
          <ScannerCorner className="bottom-[105px] left-5 border-b border-l" />
          <ScannerCorner className="bottom-[105px] right-5 border-b border-r" />
          <div className="absolute inset-x-0 bottom-0 h-[90px] bg-black/35 backdrop-blur-sm">
            <div className="flex h-full items-center justify-center">
              <div className="h-14 w-14 rounded-full border-[3px] border-white p-[3px]">
                <div className="h-full w-full rounded-full bg-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-[5%] left-1/2 flex w-[285px] -translate-x-1/2 items-center rounded-[22px] bg-white p-3 shadow-[0_12px_38px_rgba(43,38,32,0.13)]">
        <OnboardingArtworkImage
          src={ONBOARDING_ARTWORK.waterLilies.src}
          alt=""
          className="h-14 w-14 rounded-xl"
        />
        <div className="ml-3 min-w-0 flex-1">
        <p className="font-medium text-[17px] text-[#292620]">수련</p>
          <p className="mt-0.5 text-[12px] text-[#8A847D]">Claude Monet</p>
        </div>
        <ArrowRight size={19} strokeWidth={1.4} />
      </div>
    </div>
  );
}

function ScannerCorner({ className }: { className: string }) {
  return (
    <div className={`absolute h-7 w-7 border-[3px] border-white ${className}`} />
  );
}

function CollectionVisual() {
  return (
    <div className="flex h-full w-full flex-col">
      <div className="relative mx-auto h-[230px] w-[310px] shrink-0">
        <div className="absolute left-0 top-10 h-[175px] w-[128px] -rotate-[8deg] rounded-[10px] bg-white p-2 shadow-lg">
          <OnboardingArtworkImage
            src={ONBOARDING_ARTWORK.pearlEarring.src}
            alt={ONBOARDING_ARTWORK.pearlEarring.alt}
            className="h-[132px] w-full"
          />
        </div>
        <div className="absolute right-0 top-10 h-[175px] w-[128px] rotate-[8deg] rounded-[10px] bg-white p-2 shadow-lg">
          <OnboardingArtworkImage
            src={ONBOARDING_ARTWORK.cliffWalk.src}
            alt={ONBOARDING_ARTWORK.cliffWalk.alt}
            className="h-[132px] w-full"
          />
        </div>
        <div className="absolute left-1/2 top-0 z-10 w-[168px] -translate-x-1/2 rounded-[12px] bg-white p-2.5 shadow-[0_15px_35px_rgba(48,42,35,0.17)]">
          <OnboardingArtworkImage
            src={ONBOARDING_ARTWORK.sunflowers.src}
            alt={ONBOARDING_ARTWORK.sunflowers.alt}
            className="aspect-[1/1.08] w-full rounded-[6px]"
          />
          <div className="flex items-end justify-between px-1 pb-1 pt-3">
            <div>
            <p className="font-medium text-[16px] text-[#292620]">해바라기</p>
              <p className="mt-1 text-[11px] text-[#8A847D]">Vincent van Gogh</p>
            </div>
            <Heart
              size={21}
              className="fill-[#C95749] text-[#C95749]"
              strokeWidth={1.5}
            />
          </div>
        </div>
      </div>

      <div className="mt-auto grid grid-cols-3 gap-2 pb-1 text-center">
        <FeatureIcon
          icon={<Bookmark size={23} strokeWidth={1.45} />}
          label="저장하고"
        />
        <FeatureIcon
          icon={<BookOpen size={24} strokeWidth={1.45} />}
          label="감상하고"
        />
        <FeatureIcon
          icon={<Sparkles size={23} strokeWidth={1.45} />}
          label="새롭게 발견해요"
        />
      </div>
    </div>
  );
}

function OnboardingArtworkImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return (
    <div className={`relative overflow-hidden ${className ?? ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="absolute inset-0 h-full w-full object-cover"
        draggable={false}
      />
    </div>
  );
}

function FeatureIcon({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F0EEEA] text-[#302D29]">
        {icon}
      </div>
      <p className="mt-3 whitespace-nowrap text-[13px] text-[#625E58]">{label}</p>
    </div>
  );
}
