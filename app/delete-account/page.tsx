import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "계정 및 데이터 삭제",
  description:
    "AI 도슨트 계정과 관련 데이터 삭제를 앱 또는 이메일로 요청하는 안내입니다.",
};

const CONTACT_EMAIL = "siwoolee0626@gmail.com";
const DELETE_REQUEST_SUBJECT = "[AI 도슨트] 계정 삭제 요청";
const DELETE_REQUEST_BODY = [
  "가입한 이메일 주소:",
  "",
  "AI 도슨트 계정과 해당 계정에 연결된 데이터 삭제를 요청합니다.",
].join("\n");

const DELETE_REQUEST_MAILTO = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(DELETE_REQUEST_SUBJECT)}&body=${encodeURIComponent(DELETE_REQUEST_BODY)}`;

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="border-b border-border/70 pb-7">
      <h2 className="font-medium text-[1.1rem] leading-snug text-foreground">
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-[13px] leading-relaxed text-foreground/80">
        {children}
      </div>
    </section>
  );
}

export default function DeleteAccountPage() {
  return (
    <div className="page-screen">
      <header className="flex min-h-11 items-center py-1.5">
        <Link
          href="/"
          className="app-back-control text-xs tracking-wide text-muted-foreground hover:text-foreground"
        >
          뒤로
        </Link>
      </header>

      <article>
        <header className="border-b border-border/70 pb-8">
          <h1 className="type-page-title break-keep">
            AI 도슨트 계정 및 데이터 삭제
          </h1>
          <p className="mt-4 text-[13px] leading-relaxed text-foreground/80">
            AI 도슨트 계정과 관련 데이터의 삭제를 앱 내부 또는 이메일을 통해
            요청할 수 있습니다.
          </p>
          <a href={DELETE_REQUEST_MAILTO} className="btn-primary mt-6">
            계정 삭제 요청하기
          </a>
        </header>

        <div className="mt-8 space-y-8">
          <Section title="1. 앱에서 직접 삭제">
            <p>
              로그인할 수 있다면 앱에서 바로 삭제할 수 있습니다. 홈 화면 오른쪽
              위의 설정으로 이동한 뒤, 계정 관리의 계정 삭제를 누릅니다. 확인
              화면에서 계정 삭제하기를 누르면 로그인된 계정이 삭제됩니다.
            </p>
            <p>
              설정은 로그인한 계정에서만 열립니다. 앱을 지웠거나 로그인할 수
              없으면 아래 이메일로 요청하면 됩니다.
            </p>
          </Section>

          <Section title="2. 이메일로 계정 삭제 요청">
            <p>
              앱을 설치하거나 로그인하지 않아도 요청할 수 있습니다. 위 계정
              삭제 요청하기를 누르면 메일 앱이 열리고, 받는 사람, 제목, 본문이
              채워집니다.
            </p>
            <ul className="list-disc space-y-1.5 pl-4">
              <li>받는 사람: {CONTACT_EMAIL}</li>
              <li>제목: {DELETE_REQUEST_SUBJECT}</li>
              <li>본문: 가입한 이메일 주소와 삭제 요청 문구</li>
            </ul>
            <p>
              비밀번호, 인증번호, API 키는 요청하지 않습니다. 가입한 이메일
              주소만 적어 보내면 됩니다.
            </p>
            <a href={DELETE_REQUEST_MAILTO} className="btn-primary">
              계정 삭제 요청하기
            </a>
          </Section>

          <Section title="3. 삭제되는 데이터">
            <p>계정 삭제가 처리되면 그 계정에 연결된 다음 데이터가 삭제됩니다.</p>
            <ul className="list-disc space-y-1.5 pl-4">
              <li>회원 계정 및 인증 정보</li>
              <li>저장한 작품과 컬렉션</li>
              <li>
                비공개 감상, 공개 감상, 닉네임, 공개 감상 신고·숨김 기록, 최근
                본 작품, 저장한 전시, 관람 기록
              </li>
              <li>개인이 저장한 작품 사진</li>
              <li>해당 회원의 AI API 사용량 제한 기록</li>
            </ul>
            <p>
              앱에서 삭제하면 그 기기에 남은 온보딩 완료 여부와 최근 본 작품
              목록도 함께 지워집니다. 이메일 요청만으로는 이용 중인 기기의
              브라우저 기록이 바로 지워지지 않습니다.
            </p>
          </Section>

          <Section title="4. 삭제 후에도 남을 수 있는 정보">
            <ul className="list-disc space-y-1.5 pl-4">
              <li>공개 작품 및 전시 카탈로그</li>
              <li>
                외부 서비스의 보안·운영 로그. 보관 기간이 확인되지 않은 로그는
                계정 삭제와 동시에 지워진다고 볼 수 없습니다.
              </li>
              <li>
                OpenAI의 기본 악용 모니터링 로그는 최대 30일 보관될 수 있습니다.
                법령상 필요하거나 피해 방지를 위해 합리적으로 필요한 경우 더
                길어질 수 있습니다.
              </li>
              <li>Vercel Hobby 플랜의 런타임 로그는 1시간 보관됩니다.</li>
            </ul>
            <p>
              런타임 로그와 별도로, IP 주소 등 일반 개인정보는 법적·계약상
              의무와 업무에 필요한 기간 동안 남을 수 있습니다. 백업처럼 바로
              지우기 어려운 정보도 그 기간과 달리 보관될 수 있습니다.
            </p>
          </Section>

          <Section title="5. 삭제 요청 처리">
            <p>
              이메일로 보낸 요청은 자동으로 삭제되지 않습니다. 요청을 접수한
              뒤, 운영자가 계정 소유 여부를 확인한 다음 삭제합니다.
            </p>
            <p>
              본인 확인이 더 필요하면 이메일로 추가 안내를 보냅니다. 처리가
              끝나는 날을 미리 약속하지는 않습니다.
            </p>
          </Section>
        </div>

        <footer className="mt-10 space-y-3 text-center text-[12px] leading-relaxed tracking-wide text-muted-foreground">
          <p>
            <Link href="/privacy" className="underline underline-offset-2">
              개인정보처리방침
            </Link>
          </p>
          <p>
            문의:{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="underline underline-offset-2"
            >
              {CONTACT_EMAIL}
            </a>
          </p>
        </footer>
      </article>
    </div>
  );
}
