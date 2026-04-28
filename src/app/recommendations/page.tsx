"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { MatchedJob, Senior } from "@/lib/types";

function ScoreBadge({ score }: { score: number }) {
  const tone =
    score >= 5
      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
      : score >= 3
        ? "bg-amber-100 text-amber-800 border-amber-200"
        : "bg-slate-100 text-slate-700 border-slate-200";
  return (
    <span
      className={`inline-flex items-center rounded-full border-2 px-5 py-2 text-senior-base font-extrabold ${tone}`}
    >
      {score}점
    </span>
  );
}

export default function RecommendationsPage() {
  return (
    <Suspense
      fallback={<div className="text-senior-base text-slate-500">불러오는 중...</div>}
    >
      <RecommendationsInner />
    </Suspense>
  );
}

function RecommendationsInner() {
  const params = useSearchParams();
  const seniorIdFromUrl = params.get("senior");

  const [seniors, setSeniors] = useState<Senior[]>([]);
  const [activeId, setActiveId] = useState<string | null>(seniorIdFromUrl);
  const [matches, setMatches] = useState<MatchedJob[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("seniors")
        .select("*")
        .order("created_at", { ascending: false });
      setSeniors((data as Senior[]) ?? []);
      if (!activeId && data && data.length > 0) {
        setActiveId((data[0] as Senior).id);
      }
    })();
  }, []);

  useEffect(() => {
    if (!activeId) return;
    (async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("matches")
        .select("score, jobs(id, title, company, region, job_category, required_experience)")
        .eq("senior_id", activeId)
        .order("score", { ascending: false });

      if (!error && data) {
        const flat: MatchedJob[] = data.map((row: any) => ({
          job_id: row.jobs.id,
          title: row.jobs.title,
          company: row.jobs.company,
          region: row.jobs.region,
          job_category: row.jobs.job_category,
          required_experience: row.jobs.required_experience,
          score: row.score,
        }));
        setMatches(flat);
      }
      setLoading(false);
    })();
  }, [activeId]);

  const activeSenior = seniors.find((s) => s.id === activeId);

  return (
    <div className="space-y-10">
      <header className="space-y-4">
        <h1 className="text-senior-2xl font-extrabold text-slate-900">추천 일자리</h1>
        <Link href="/register" className="btn-secondary w-full">
          새 시니어 등록
        </Link>
      </header>

      <section className="card space-y-5">
        <div>
          <label className="field-label" htmlFor="senior-select">시니어 선택</label>
          <select
            id="senior-select"
            className="field-input"
            value={activeId ?? ""}
            onChange={(e) => setActiveId(e.target.value)}
          >
            {seniors.length === 0 && <option value="">등록된 시니어가 없습니다</option>}
            {seniors.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} · {s.region} · {s.job_category} · 경력 {s.years_experience}년
              </option>
            ))}
          </select>
        </div>

        {activeSenior && (
          <div className="grid grid-cols-2 gap-3">
            <Info label="이름" value={activeSenior.name} />
            <Info label="지역" value={activeSenior.region} />
            <Info label="희망 직종" value={activeSenior.job_category} />
            <Info label="경력" value={`${activeSenior.years_experience}년`} />
          </div>
        )}
      </section>

      <section className="space-y-5">
        <h2 className="text-senior-xl font-bold text-slate-900">
          매칭 결과
          {matches.length > 0 && (
            <span className="ml-2 text-senior-base font-semibold text-slate-500">
              ({matches.length}건)
            </span>
          )}
        </h2>

        {loading && (
          <div className="text-senior-base text-slate-500">매칭을 불러오는 중...</div>
        )}

        {!loading && matches.length === 0 && (
          <div className="card text-senior-base text-slate-600">
            매칭된 일자리가 없습니다. 시니어를 등록하거나 일자리 데이터를 추가해 주세요.
          </div>
        )}

        <ul className="space-y-5">
          {matches.map((m) => (
            <li key={m.job_id} className="card space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h3 className="text-senior-xl font-bold text-slate-900">{m.title}</h3>
                <ScoreBadge score={m.score} />
              </div>
              <p className="text-senior-base text-slate-700">{m.company}</p>
              <div className="flex flex-wrap gap-2">
                <Tag>지역 · {m.region}</Tag>
                <Tag>직종 · {m.job_category}</Tag>
                <Tag>요구 경력 · {m.required_experience}년</Tag>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 px-5 py-4">
      <div className="text-base text-slate-500">{label}</div>
      <div className="mt-1 text-senior-lg font-bold text-slate-900">{value}</div>
    </div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-slate-100 px-4 py-2 text-base font-semibold text-slate-700">
      {children}
    </span>
  );
}
