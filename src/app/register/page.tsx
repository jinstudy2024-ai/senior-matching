"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { JOB_CATEGORIES, REGIONS } from "@/lib/types";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    age: "",
    region: REGIONS[0],
    job_category: JOB_CATEGORIES[0],
    years_experience: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const age = Number(form.age);
    const yearsExp = Number(form.years_experience || 0);
    if (!form.name.trim()) return setError("이름을 입력해 주세요.");
    if (!Number.isFinite(age) || age < 40 || age > 100)
      return setError("나이는 40~100 사이의 숫자로 입력해 주세요.");
    if (!Number.isFinite(yearsExp) || yearsExp < 0)
      return setError("경력(년)은 0 이상의 숫자로 입력해 주세요.");

    setSubmitting(true);
    const { data: senior, error: insertErr } = await supabase
      .from("seniors")
      .insert({
        name: form.name.trim(),
        age,
        region: form.region,
        job_category: form.job_category,
        years_experience: yearsExp,
      })
      .select()
      .single();

    if (insertErr || !senior) {
      setSubmitting(false);
      setError(`등록 실패: ${insertErr?.message ?? "알 수 없는 오류"}`);
      return;
    }

    const { error: rpcErr } = await supabase.rpc("run_matching", {
      p_senior_id: senior.id,
    });
    if (rpcErr) {
      setSubmitting(false);
      setError(`매칭 실패: ${rpcErr.message}`);
      return;
    }

    router.push(`/recommendations?senior=${senior.id}`);
  }

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <h1 className="text-senior-2xl font-extrabold text-slate-900">시니어 등록</h1>
        <p className="text-senior-base text-slate-600">
          다섯 가지만 입력하시면 바로 일자리를 추천해 드립니다.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="card space-y-8">
        <div>
          <label className="field-label" htmlFor="name">이름</label>
          <input
            id="name"
            className="field-input"
            placeholder="홍길동"
            value={form.name}
            onChange={update("name")}
            autoComplete="name"
            required
          />
        </div>

        <div>
          <label className="field-label" htmlFor="age">나이</label>
          <input
            id="age"
            className="field-input"
            inputMode="numeric"
            placeholder="65"
            value={form.age}
            onChange={update("age")}
            required
          />
        </div>

        <div>
          <label className="field-label" htmlFor="region">지역</label>
          <select
            id="region"
            className="field-input"
            value={form.region}
            onChange={update("region")}
          >
            {REGIONS.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="field-label" htmlFor="job_category">희망 직종</label>
          <select
            id="job_category"
            className="field-input"
            value={form.job_category}
            onChange={update("job_category")}
          >
            {JOB_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="field-label" htmlFor="years_experience">관련 경력 (년)</label>
          <input
            id="years_experience"
            className="field-input"
            inputMode="numeric"
            placeholder="3"
            value={form.years_experience}
            onChange={update("years_experience")}
          />
          <p className="mt-3 text-base text-slate-500">없다면 0으로 두세요.</p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl border-2 border-red-200 bg-red-50 p-5 text-senior-base font-semibold text-red-800"
          >
            {error}
          </div>
        )}

        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          {submitting ? "매칭 중..." : "등록하고 추천받기"}
        </button>
      </form>
    </div>
  );
}
