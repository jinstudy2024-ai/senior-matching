-- ====================================================================
-- 시니어 자동 매칭 시스템 - Supabase 스키마
-- 사용법: Supabase Dashboard > SQL Editor 에 붙여 넣고 Run
-- ====================================================================

-- 1) 시니어 테이블
create table if not exists public.seniors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  age int not null check (age between 40 and 100),
  region text not null,                 -- 예: "서울", "경기", "부산"
  job_category text not null,           -- 예: "사무", "운전", "조리", "경비"
  years_experience int not null default 0 check (years_experience >= 0),
  created_at timestamptz not null default now()
);

-- 2) 일자리 테이블
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  company text not null,
  region text not null,
  job_category text not null,
  required_experience int not null default 0 check (required_experience >= 0),
  created_at timestamptz not null default now()
);

-- 3) 매칭 결과 테이블 (등록 시 자동 채워짐)
create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  senior_id uuid not null references public.seniors(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  score int not null,
  created_at timestamptz not null default now(),
  unique (senior_id, job_id)
);

create index if not exists matches_senior_idx on public.matches(senior_id);
create index if not exists matches_score_idx on public.matches(score desc);

-- ====================================================================
-- 매칭 RPC: 시니어 1명에 대해 모든 일자리를 채점하고 matches 에 저장
-- 점수 규칙: 지역 일치 +3 / 직종 일치 +2 / 경력 충족 +1
-- ====================================================================
create or replace function public.run_matching(p_senior_id uuid)
returns table (
  job_id uuid,
  title text,
  company text,
  region text,
  job_category text,
  required_experience int,
  score int
)
language plpgsql
as $$
begin
  -- 기존 매칭 삭제 (재등록 대비)
  delete from public.matches where senior_id = p_senior_id;

  -- 새 매칭 계산 후 저장
  insert into public.matches (senior_id, job_id, score)
  select
    s.id,
    j.id,
    (case when s.region = j.region then 3 else 0 end)
    + (case when s.job_category = j.job_category then 2 else 0 end)
    + (case when s.years_experience >= j.required_experience then 1 else 0 end) as score
  from public.seniors s
  cross join public.jobs j
  where s.id = p_senior_id;

  -- 결과 반환 (점수 0 포함, 0점은 UI에서 필터링 가능)
  return query
  select
    j.id,
    j.title,
    j.company,
    j.region,
    j.job_category,
    j.required_experience,
    m.score
  from public.matches m
  join public.jobs j on j.id = m.job_id
  where m.senior_id = p_senior_id
  order by m.score desc, j.created_at desc;
end;
$$;

-- ====================================================================
-- 관리자 대시보드용: 시니어 KPI
-- ====================================================================
create or replace view public.senior_kpi as
select
  s.id as senior_id,
  s.name,
  s.region,
  s.job_category,
  s.years_experience,
  s.created_at,
  coalesce(max(m.score), 0) as best_score,
  count(case when m.score > 0 then 1 end) as matched_jobs
from public.seniors s
left join public.matches m on m.senior_id = s.id
group by s.id;

-- ====================================================================
-- 권한: 데모용 - 익명에게도 select/insert 허용 (실서비스에선 좁히세요)
-- ====================================================================
alter table public.seniors enable row level security;
alter table public.jobs enable row level security;
alter table public.matches enable row level security;

drop policy if exists "anon read seniors" on public.seniors;
drop policy if exists "anon insert seniors" on public.seniors;
drop policy if exists "anon read jobs" on public.jobs;
drop policy if exists "anon read matches" on public.matches;

create policy "anon read seniors"   on public.seniors for select using (true);
create policy "anon insert seniors" on public.seniors for insert with check (true);
create policy "anon read jobs"      on public.jobs    for select using (true);
create policy "anon read matches"   on public.matches for select using (true);

grant usage on schema public to anon, authenticated;
grant select, insert on public.seniors to anon, authenticated;
grant select on public.jobs to anon, authenticated;
grant select on public.matches to anon, authenticated;
grant select on public.senior_kpi to anon, authenticated;
grant execute on function public.run_matching(uuid) to anon, authenticated;

-- ====================================================================
-- 샘플 일자리 시드 (필요 시 다시 실행)
-- ====================================================================
insert into public.jobs (title, company, region, job_category, required_experience) values
  ('아파트 경비원', '한빛관리', '서울', '경비', 1),
  ('학교 급식 보조', '서울급식', '서울', '조리', 0),
  ('택배 분류 보조', '한국로지스', '경기', '물류', 0),
  ('마을버스 기사', '시흥교통', '경기', '운전', 5),
  ('도서관 사서 보조', '구립도서관', '서울', '사무', 2),
  ('주차관리원', '주차119', '부산', '경비', 0),
  ('어린이집 통학 도우미', '햇살어린이집', '서울', '돌봄', 1),
  ('식당 홀 서빙', '한솥식당', '경기', '조리', 0),
  ('환경 미화원', '깨끗한도시', '부산', '미화', 0),
  ('관공서 민원 안내', '시청협력', '서울', '사무', 3)
on conflict do nothing;
