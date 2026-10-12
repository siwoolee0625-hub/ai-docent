import { AI_TRUST_FOOTNOTE, AI_TRUST_GUIDE } from "@/lib/account";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description: "AI 도슨트 서비스의 개인정보처리방침입니다.",
};

const POLICY_DATE = "2026년 10월 11일";
const CONTACT_EMAIL = "siwoolee0626@gmail.com";

function TransferTable({
  rows,
}: {
  rows: Array<{ label: string; value: ReactNode }>;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-[13px]">
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th className="w-[38%] border border-border/70 p-3 align-top font-medium text-foreground">
                {row.label}
              </th>
              <td className="border border-border/70 p-3 align-top">{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Section({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-6 border-b border-border/70 pb-7">
      <h2 className="font-medium text-[1.1rem] leading-snug text-foreground">
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-[13px] leading-relaxed text-foreground/80">
        {children}
      </div>
    </section>
  );
}

export default function PrivacyPage() {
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
          <h1 className="type-page-title break-keep">개인정보처리방침</h1>
          <p className="mt-4 text-[13px] leading-relaxed text-foreground/80">
            AI 도슨트는 이용자의 개인정보를 소중하게 생각하며, 관련 법령에 따라
            개인정보를 보호하기 위해 노력합니다. 본 방침은 서비스 이용 과정에서
            처리되는 개인정보와 그 처리 방법을 안내합니다.
          </p>
          <p className="mt-4 text-[12px] tracking-wide text-muted-foreground">
            시행일: {POLICY_DATE}
          </p>
        </header>

        <div className="mt-8 space-y-8">
          <Section title="1. 개인정보의 처리 목적">
            <p>
              AI 도슨트는 회원 인증, 작품 인식 및 AI 해설 제공, 관심 작품과
              컬렉션 관리, 공개 감상 제공과 운영, 서비스 안정성 확보 및 부정
              이용 방지를 위해 필요한 정보를 처리합니다.
            </p>
          </Section>

          <Section title="2. 처리하는 개인정보 항목">
            <ul className="list-disc space-y-1.5 pl-4">
              <li>회원 이용: 이메일 주소, 회원 식별 정보</li>
              <li>
                작품 탐색: 이용자가 업로드한 이미지, 입력한 질문 및 대화 내용
              </li>
              <li>개인화 기능: 저장한 작품, 컬렉션 및 관련 설정</li>
              <li>
                공개 감상: 이용자가 직접 입력한 닉네임, 공개 감상 내용, 작성
                시각
              </li>
              <li>
                공개 감상 운영: 신고 기록, 숨김 기록. 신고 내용은 다른
                이용자에게 보이지 않습니다.
              </li>
              <li>
                서비스 운영: 접속 기록, IP 주소 등 보안 및 사용량 제한에 필요한
                정보
              </li>
            </ul>
            <p>
              공개 감상은 작품 화면에서 공개를 선택하고 저장한 경우에만
              만들어집니다. 로그인한 이용자는 그 작품 화면에서 닉네임, 내용,
              작성일을 볼 수 있습니다. 비공개 감상, 개인 작품 사진, 이메일, AI
              도슨트 대화는 공개 감상에 포함되지 않습니다.
            </p>
            <p>
              실제 저장되는 정보와 일시적으로 처리되는 정보는 서비스 기능에 따라
              구분됩니다. 도슨트 채팅 질문은 답변을 만들기 위해 서버로
              전달되지만, 대화 전체를 별도의 계정 기록으로 저장하지는 않습니다.
            </p>
          </Section>

          <Section title="3. 개인정보의 처리 및 보유 기간">
            <p>
              개인정보는 수집·이용 목적이 달성되거나 회원이 탈퇴한 경우
              원칙적으로 파기합니다. 다만 관계 법령에 따라 보관이 필요한 정보는
              해당 법령에서 정한 기간 동안 보관할 수 있습니다.
            </p>
            <p>
              서비스 보안 및 사용량 제한을 위해 처리되는 기록은 별도의 운영
              기준에 따라 관리됩니다.
            </p>
          </Section>

          <Section id="ai-guide" title="4. 외부 서비스 이용">
            <p>
              AI 도슨트는 서비스 제공을 위해 다음과 같은 외부 기술 서비스를
              사용합니다.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr>
                    <th className="border border-border/70 p-3 font-medium text-foreground">
                      서비스
                    </th>
                    <th className="border border-border/70 p-3 font-medium text-foreground">
                      용도
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-border/70 p-3">Supabase</td>
                    <td className="border border-border/70 p-3">
                      회원 인증 및 데이터 관리
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-border/70 p-3">OpenAI</td>
                    <td className="border border-border/70 p-3">
                      작품 분석 및 AI 답변 생성
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-border/70 p-3">Vercel</td>
                    <td className="border border-border/70 p-3">
                      웹 서비스 및 서버 운영
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              AI 기능을 이용하는 경우 질문이나 이미지 등 요청 처리에 필요한
              정보가 AI 서비스에 전송될 수 있습니다.
            </p>
            <ul className="list-disc space-y-1.5 pl-4">
              <li>
                작품 찾기 사진은 식별을 위해 서버에서 OpenAI로 전달됩니다.
                저장을 선택하지 않으면 이 앱의 사용자 저장소에 사진을 남기지
                않습니다.
              </li>
              <li>
                저장을 선택하면 사진은 비공개 personal-artworks 저장소에 계정
                소유로 보관됩니다.
              </li>
            </ul>
            <p>{AI_TRUST_GUIDE}</p>
            <p className="text-[12px] tracking-wide text-muted-foreground">
              {AI_TRUST_FOOTNOTE}
            </p>
          </Section>

          <Section title="5. 개인정보의 제3자 제공 및 국외 이전">
            <p>
              회원 인증, 데이터 저장, AI 기능과 웹 서비스 운영을 위해 개인정보가
              국외에서 처리될 수 있습니다. 개인정보 보호법 제28조의8에서 정한
              고지 사항에 따라 현재 확인된 처리 내용을 안내합니다.
            </p>
            <p className="font-medium text-foreground">Supabase</p>
            <TransferTable
              rows={[
                {
                  label: "이전받는 업체 및 연락처",
                  value:
                    "Supabase Pte. Ltd. (privacy@supabase.com). 공개된 데이터 처리 부록의 계약 당사자입니다.",
                },
                {
                  label: "이전 국가",
                  value:
                    "이 프로젝트의 기본 데이터베이스, 인증, 파일 저장 리전은 싱가포르입니다. 로그와 하위 처리자의 처리 국가는 싱가포르와 다를 수 있으며, 그 국가는 현재 프로젝트 설정만으로 확정되지 않았습니다.",
                },
                {
                  label: "이전되는 개인정보 항목",
                  value:
                    "회원 이메일, 인증 정보, 회원 ID, 닉네임, 저장한 작품, 컬렉션, 비공개 감상 및 관람 기록, 공개 감상, 공개 감상 신고·숨김 기록, 개인 작품 사진, AI API 사용량 제한 기록.",
                },
                {
                  label: "이전 목적",
                  value: "회원 인증, 계정 데이터와 사진 저장, AI 사용량 제한.",
                },
                {
                  label: "이전 시점 및 방법",
                  value:
                    "가입, 로그인, 저장과 조회 시 암호화된 통신(HTTPS)으로 Supabase에 전송합니다.",
                },
                {
                  label: "보유 및 이용 기간",
                  value:
                    "회원 탈퇴 시 해당 회원의 인증 정보, 저장 데이터, 개인 작품 사진, AI API 사용량 제한 기록을 삭제합니다. 현재 사용하는 Free 플랜에서는 예약 데이터베이스 백업이 제공되지 않습니다. 로그와 하위 처리자 쪽 보관 기간은 이 설정만으로 확정되지 않았습니다.",
                },
                {
                  label: "거부 방법과 효과",
                  value: (
                    <>
                      {CONTACT_EMAIL}로 국외 이전 거부를 요청하거나, 설정에서
                      계정을 삭제할 수 있습니다. 거부하거나 탈퇴하면 회원 인증과
                      데이터 저장을 이용할 수 없습니다.
                    </>
                  ),
                },
              ]}
            />
            <p className="font-medium text-foreground">OpenAI</p>
            <TransferTable
              rows={[
                {
                  label: "이전받는 업체 및 연락처",
                  value:
                    "OpenAI API 사업자. 공개된 문의 주소는 privacy@openai.com입니다. 공개 데이터 처리 부록은 유럽경제지역·스위스 밖 고객에 대해 OpenAI OpCo, LLC(미국 샌프란시스코)를, 유럽경제지역·스위스 고객에 대해 OpenAI Ireland Ltd.를 적고 있습니다. 이 계정의 계약 법인이 어느 쪽인지는 계약서로 최종 확인이 필요합니다.",
                },
                {
                  label: "이전 국가",
                  value:
                    "하나의 국가로 확정되어 있지 않습니다. 앱은 지역을 지정하지 않는 주소(api.openai.com)로 요청을 보냅니다. 공개 하위 처리자 목록에는 미국을 포함한 여러 국가의 인프라가 적혀 있습니다.",
                },
                {
                  label: "이전되는 개인정보 항목",
                  value:
                    "작품 인식에 사용한 이미지, AI 도슨트 질문과 같은 화면의 최근 대화, 작품 제목·작가·연도 등 카탈로그 정보, 공개 작품 이미지 주소. 이메일과 회원 ID는 API 요청 본문에 포함하지 않습니다. 대화는 앱의 계정 기록으로 저장하지 않습니다.",
                },
                {
                  label: "이전 목적",
                  value: "작품 인식과 AI 도슨트 답변 생성.",
                },
                {
                  label: "이전 시점 및 방법",
                  value:
                    "작품 찾기 또는 AI 도슨트를 사용할 때 서버가 암호화된 통신(HTTPS)으로 전송합니다.",
                },
                {
                  label: "보유 및 이용 기간",
                  value:
                    "학습 데이터 공유 설정은 꺼져 있습니다. 공식 문서상 API로 보낸 데이터는 운영자가 명시적으로 공유에 동의하지 않으면 모델 학습에 사용되지 않습니다. 호출 기록은 요청마다 켜져 있습니다. 공식 문서상 이 API의 악용 모니터링 로그에는 요청과 응답이 포함될 수 있고, 기본 보관 기간은 최대 30일입니다. 법령상 필요하거나 피해 방지를 위해 합리적으로 필요한 경우 더 길어질 수 있다고 안내되어 있습니다.",
                },
                {
                  label: "거부 방법과 효과",
                  value: (
                    <>
                      {CONTACT_EMAIL}로 국외 이전 거부를 요청하거나, 설정에서
                      계정을 삭제할 수 있습니다. 거부하거나 탈퇴하면 작품 인식과
                      AI 도슨트 답변을 이용할 수 없습니다.
                    </>
                  ),
                },
              ]}
            />
            <p className="font-medium text-foreground">Vercel</p>
            <TransferTable
              rows={[
                {
                  label: "이전받는 업체 및 연락처",
                  value:
                    "Vercel Inc. (privacy@vercel.com, 440 N Barranca Avenue #4133, Covina, CA 91723, United States). 공개된 데이터 처리 부록은 Pro와 Enterprise 요금제에 적용된다고 적혀 있습니다. 현재 요금제는 Hobby이며, 그 부록이 이 요금제에 적용되는지는 최종 확인이 필요합니다.",
                },
                {
                  label: "이전 국가",
                  value:
                    "서버 함수는 미국 워싱턴 D.C. 인근(iad1)에서 실행됩니다. Vercel 개인정보 처리방침은 미국과 그 밖에 Vercel이 운영하는 지역에서의 처리도 안내합니다.",
                },
                {
                  label: "이전되는 개인정보 항목",
                  value:
                    "IP 주소, 요청 경로·시각·브라우저 등 요청 정보, 로그인 세션 관련 데이터. AI 기능을 쓸 때 이미지와 질문은 서버 함수를 통과합니다.",
                },
                {
                  label: "이전 목적",
                  value: "웹 서비스 제공, 서버 함수 실행, 보안과 운영.",
                },
                {
                  label: "이전 시점 및 방법",
                  value:
                    "배포된 서비스에 접속하거나 API를 호출할 때 암호화된 통신(HTTPS)으로 전송합니다.",
                },
                {
                  label: "보유 및 이용 기간",
                  value:
                    "Hobby 플랜의 런타임 로그는 1시간 보관됩니다. 런타임 로그와 별도로, IP 주소 등 일반 개인정보는 Vercel 개인정보 처리방침에 따라 법적·계약상 의무와 업무에 필요한 기간 동안 보관될 수 있습니다. 백업처럼 바로 지우기 어려운 정보는 그 기간과 달리 보관될 수 있습니다.",
                },
                {
                  label: "거부 방법과 효과",
                  value: (
                    <>
                      {CONTACT_EMAIL}로 국외 이전 거부를 요청하거나, 설정에서
                      계정을 삭제할 수 있습니다. 거부하거나 탈퇴하면 이 웹
                      서비스 이용이 제한됩니다.
                    </>
                  ),
                },
              ]}
            />
            <p>
              업체별 거부 요청과 계정 삭제를 처리하면 회원 인증, 데이터 저장,
              AI 기능 이용이 제한될 수 있습니다. 앱 안에 업체별로 이전만 끄는
              설정은 없습니다.
            </p>
          </Section>

          <Section title="6. 개인정보의 파기">
            <p>
              개인정보의 보유 기간이 종료되거나 처리 목적이 달성되면 해당 정보를
              파기합니다. 전자적 파일은 복구하기 어려운 방법으로 삭제하고, 법령에
              따라 별도 보관이 필요한 정보는 분리하여 관리합니다.
            </p>
          </Section>

          <Section title="7. 이용자의 권리">
            <p>
              이용자는 자신의 개인정보에 대해 열람, 정정, 삭제 및 처리정지를
              요청할 수 있습니다. 앱에서 제공하는 계정 삭제 기능을 통해 회원
              탈퇴를 요청할 수 있으며, 추가 문의는 아래 연락처로 접수할 수
              있습니다.
            </p>
            <p>
              설정에서 계정을 삭제하면 저장한 작품, 컬렉션, 비공개 감상, 공개
              감상, 공개 감상 신고·숨김 기록, 닉네임, 최근 본 작품, 저장한 전시,
              관람 기록, 개인 작품 사진 등 계정에 연결된 데이터가 삭제됩니다.
              공개 감상을 삭제하면 다른 이용자에게도 더 이상 보이지 않습니다.
              공개 작품과 전시 카탈로그는 삭제되지 않습니다.
            </p>
          </Section>

          <Section title="8. 개인정보 보호를 위한 조치">
            <p>
              AI 도슨트는 개인정보 접근 권한 제한, 인증 및 접근 통제, 서버 측
              API 키 관리, 비정상적인 서비스 이용 방지 등 개인정보 보호를 위한
              조치를 적용합니다.
            </p>
          </Section>

          <Section title="9. 개인정보 관련 문의">
            <p>
              개인정보 처리에 관한 문의 및 권리 행사 요청은 아래 이메일로 접수할
              수 있습니다.
            </p>
            <p className="font-medium text-foreground">
              이메일:{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="underline underline-offset-2"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
          </Section>

          <Section title="10. 개인정보처리방침 변경">
            <p>
              본 방침이 변경되는 경우 서비스 내 공지 또는 개인정보처리방침
              페이지를 통해 변경 내용을 안내합니다.
            </p>
          </Section>
        </div>

        <footer className="mt-10 text-center text-[12px] tracking-wide text-muted-foreground">
          © AI Docent
        </footer>
      </article>
    </div>
  );
}
