# AI 도슨트

작품 이미지를 중심으로 작품을 발견하고, AI 도슨트와 대화하며 이해하고, 저장한 작품으로 취향을 쌓아 다음 작품을 추천받는 서비스입니다.

## 주요 기능

- 작품 탐색, 검색, 작품 상세
- 작품 자료를 근거로 한 AI 도슨트 대화
- 회원가입과 로그인
- 작품 저장과 컬렉션
- 취향 프로필과 추천
- 카메라 스캔으로 작품 찾기
- 전시 정보와 방문 기록
- 공개 작품 페이지와 전시 페이지 공유

AI 답변은 사실과 해석을 구분하며, 오류가 있을 수 있습니다. 사실 정보는 출처와 함께 확인하는 것을 전제로 합니다.

## 기술 스택

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase PostgreSQL, Supabase Auth
- OpenAI API (서버 Route Handler에서만 호출)
- Capacitor Android

사용자 데이터는 Supabase RLS로 보호합니다. `OPENAI_API_KEY`와 `SUPABASE_SERVICE_ROLE_KEY`는 서버에서만 사용합니다.

## 실행 방법

Node.js 20 이상이 필요합니다.

```bash
npm install
```

`.env.example`을 `.env.local`로 복사한 뒤, 본인 Supabase 프로젝트와 OpenAI 키로 값을 채웁니다. 예시 파일의 값은 자리표시자입니다.

```bash
npm run dev
```

개발 서버는 [http://localhost:3000](http://localhost:3000) 에서 실행됩니다.

데이터베이스 스키마는 `supabase/migrations`의 SQL을 Supabase 프로젝트에 적용해야 합니다. 이 저장소는 마이그레이션을 자동으로 적용하지 않습니다.

## 환경 변수

| 이름 | 용도 |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 프로젝트 URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | 브라우저에 노출되는 publishable 또는 anon 키 |
| `OPENAI_API_KEY` | 서버 전용. AI 도슨트, 설명, 작품 인식 |
| `SUPABASE_SERVICE_ROLE_KEY` | 서버 전용. 계정 삭제와 로컬 스크립트 |

선택 항목은 `.env.example`에 적혀 있습니다. `.env`, `.env.local`과 실제 키 값은 커밋하지 않습니다.

## Android 서명

업로드 키스토어와 `keystore.properties`는 저장소 밖에 둡니다. 템플릿은 `android/keystore.properties.example`입니다. `android/local.properties`와 APK, AAB 빌드 결과물도 커밋하지 않습니다.
