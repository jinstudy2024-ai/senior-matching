import Link from "next/link";

export default function HomePage() {
  return (
    <div className="space-y-12">
      <section className="space-y-6 text-center">
        <h1 className="text-senior-2xl font-extrabold text-slate-900">
          시니어와 일자리를
          <br />
          <span className="text-brand">자동으로</span> 이어드립니다
        </h1>
        <p className="text-senior-lg text-slate-700">
          다섯 가지만 알려주시면,
          <br />
          가장 잘 맞는 일자리를 추천해 드려요.
        </p>
        <div className="pt-2">
          <Link href="/register" className="btn-primary w-full">
            시니어 등록하러 가기
          </Link>
        </div>
      </section>

      <section className="space-y-5">
        <Step n="1" title="등록" desc="이름·지역·직종·경력을 한 번만 입력하세요." />
        <Step n="2" title="자동 매칭" desc="등록 즉시 모든 일자리와 비교해 점수를 매깁니다." />
        <Step n="3" title="추천" desc="점수가 높은 일자리부터 한눈에 보여드려요." />
      </section>
    </div>
  );
}

function Step({ n, title, desc }: { n: string; title: string; desc: string }) {
  return (
    <div className="card flex items-start gap-5">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-light text-senior-lg font-extrabold text-brand">
        {n}
      </div>
      <div>
        <div className="text-senior-xl font-bold text-slate-900">{title}</div>
        <p className="mt-2 text-senior-base text-slate-700">{desc}</p>
      </div>
    </div>
  );
}
