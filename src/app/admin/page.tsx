"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { SeniorKpi } from "@/lib/types";

export default function AdminPage() {
  const [rows, setRows] = useState<SeniorKpi[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("senior_kpi")
        .select("*")
        .order("created_at", { ascending: false });
      setRows((data as SeniorKpi[]) ?? []);
      setLoading(false);
    })();
  }, []);

  const total = rows.length;
  const matched = rows.filter((r) => r.matched_jobs > 0).length;
  const unmatched = total - matched;

  const filtered = rows.filter((r) => {
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      r.name.toLowerCase().includes(q) ||
      r.region.toLowerCase().includes(q) ||
      r.job_category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-senior-2xl font-extrabold text-slate-900">담당자 대시보드</h1>
        <Link href="/register" className="btn-secondary">시니어 등록</Link>
      </div>

      <section className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="전체 시니어" value={total} tone="brand" />
        <KpiCard label="매칭 완료" value={matched} tone="emerald" />
        <KpiCard label="미매칭" value={unmatched} tone="rose" />
      </section>

      <section className="card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-senior-xl font-bold">전체 추천 목록</h2>
          <input
            className="field-input max-w-sm"
            placeholder="이름·지역·직종 검색"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="text-senior-base text-slate-500">불러오는 중...</div>
        ) : filtered.length === 0 ? (
          <div className="text-senior-base text-slate-500">표시할 시니어가 없습니다.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-senior-base">
              <thead className="text-base text-slate-500 border-b">
                <tr>
                  <Th>이름</Th>
                  <Th>지역</Th>
                  <Th>직종</Th>
                  <Th>경력</Th>
                  <Th>매칭 일자리 수</Th>
                  <Th>최고 점수</Th>
                  <Th>상세</Th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.senior_id} className="border-b last:border-0">
                    <Td className="font-bold">{r.name}</Td>
                    <Td>{r.region}</Td>
                    <Td>{r.job_category}</Td>
                    <Td>{r.years_experience}년</Td>
                    <Td>
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-base font-semibold ${
                          r.matched_jobs > 0
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {r.matched_jobs}건
                      </span>
                    </Td>
                    <Td className="font-bold">{r.best_score}점</Td>
                    <Td>
                      <Link
                        href={`/recommendations?senior=${r.senior_id}`}
                        className="text-brand font-bold hover:underline"
                      >
                        보기 →
                      </Link>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function KpiCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "brand" | "emerald" | "rose";
}) {
  const styles = {
    brand: "bg-brand-light text-brand-dark",
    emerald: "bg-emerald-100 text-emerald-800",
    rose: "bg-rose-100 text-rose-800",
  }[tone];
  return (
    <div className="card">
      <div className={`inline-flex rounded-full px-3 py-1 text-base font-semibold ${styles}`}>
        {label}
      </div>
      <div className="mt-3 text-senior-2xl font-extrabold text-slate-900">{value}</div>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="py-3 pr-4 font-semibold">{children}</th>;
}
function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <td className={`py-4 pr-4 ${className}`}>{children}</td>;
}
