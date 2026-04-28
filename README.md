# 상상우리 시니어 자동 매칭 시스템

주 15시간 걸리던 시니어↔일자리 수기 매칭을 **등록 즉시 자동 매칭**으로 바꾸는 데모입니다.

## 화면

| 경로 | 역할 |
|---|---|
| `/register` | 시니어가 이름·나이·지역·직종·경력을 입력하면 즉시 매칭이 실행됩니다 |
| `/recommendations` | 등록된 시니어별 매칭 일자리(점수순) |
| `/admin` | 담당자용 KPI 카드 + 전체 추천 목록 |

## 매칭 점수 규칙

`run_matching(p_senior_id)` RPC가 모든 일자리에 대해 점수를 계산해 `matches` 테이블에 저장합니다.

- 지역 일치 → **+3**
- 직종 일치 → **+2**
- 경력 충족(`years_experience >= required_experience`) → **+1**

## 실행 순서

### 1. Supabase 프로젝트 만들기

1. <https://supabase.com> 에 가입 후 새 프로젝트 생성
2. 좌측 **SQL Editor** 열기
3. `supabase/schema.sql` 전체 내용을 붙여 넣고 **Run**
   - 테이블·RPC·뷰·샘플 일자리 10건이 한 번에 생성됩니다
4. **Project Settings → API** 에서 `Project URL` 과 `anon public key` 복사

### 2. 로컬 실행

```bash
cd senior-matching
cp .env.local.example .env.local
# .env.local 에 위에서 복사한 URL/KEY 붙여넣기

npm install
npm run dev
```

브라우저에서 <http://localhost:3000> 열기.

### 3. GitHub + Vercel 배포

```bash
git init
git add .
git commit -m "feat: 시니어 자동 매칭 MVP"
git remote add origin https://github.com/<YOUR>/<REPO>.git
git push -u origin main
```

1. <https://vercel.com/new> 에서 위 레포 임포트
2. **Environment Variables** 두 개 추가
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Deploy

## 폴더 구조

```
senior-matching/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # 공통 헤더/내비
│   │   ├── page.tsx                # 홈
│   │   ├── register/page.tsx       # 시니어 등록 + 즉시 매칭
│   │   ├── recommendations/page.tsx# 점수순 추천 목록
│   │   └── admin/page.tsx          # 담당자 대시보드
│   └── lib/
│       ├── supabase.ts             # 브라우저용 supabase 클라이언트
│       └── types.ts                # 공유 타입 + 지역/직종 옵션
├── supabase/
│   └── schema.sql                  # 테이블·RPC·뷰·시드
└── ...
```

## 시니어 친화 UI 원칙

- 본문 기준 18px, 폼/버튼 24~32px (`text-senior-*` 토큰)
- 큰 라운드(rx-2xl/3xl), 5px 이상 굵기 패딩, 명확한 색 대비
- 폼 필드는 한 줄에 하나, 한국어 placeholder 와 도움말 제공

## 다음 단계 아이디어

- 일자리 등록 화면(/jobs/new) 추가
- 매칭 가중치를 담당자가 슬라이더로 조정
- 추천을 "확정/거절"로 표시해 담당자 워크플로 추적
- 카카오 알림톡으로 매칭 결과 시니어에게 발송
