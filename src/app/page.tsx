import Link from "next/link";

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="card">
        <h1 className="text-senior-2xl font-extrabold text-slate-900">
          시니어와 일자리를 <span className="text-brand">자동으로</span> 이어드립니다
        </h1>
        <p className="mt-4 text-senior-lg text-slate-700 leading-relaxed">
          이름·나이·지역·직종·경력 다섯 가지만 알려주시면,
          <br />
          상상우리가 가장 잘 맞는 일자리를 점수 순으로 추천해 드려요.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/register" className="btn-primary">
            시니어 등록하러 가기
          </Link>
          <Link href="/admin" className="btn-secondary">
            담당자 대시보드
          </Link>
        </div>
      </section>

      <section className="grid gap-6 sm:grid-cols-3">
        <div className="card">
          <div className="text-senior-xl font-bold text-brand">1. 등록</div>
          <p className="mt-2 text-slate-700 text-senior-base">
            이름·지역·직종·경력을 한 번만 입력하세요.
          </p>
        </div>
        <div className="card">
          <div className="text-senior-xl font-bold text-brand">2. 자동 매칭</div>
          <p className="mt-2 text-slate-700 text-senior-base">
            등록 즉시 모든 일자리와 비교해 점수를 매깁니다.
          </p>
        </div>
        <div className="card">
          <div className="text-senior-xl font-bold text-brand">3. 추천</div>
          <p className="mt-2 text-slate-700 text-senior-base">
            점수가 높은 일자리부터 한눈에 보여드려요.
          </p>
        </div>
      </section>
    </div>
  );
}
