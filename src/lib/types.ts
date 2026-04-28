export type Senior = {
  id: string;
  name: string;
  age: number;
  region: string;
  job_category: string;
  years_experience: number;
  created_at: string;
};

export type Job = {
  id: string;
  title: string;
  company: string;
  region: string;
  job_category: string;
  required_experience: number;
  created_at: string;
};

export type MatchedJob = {
  job_id: string;
  title: string;
  company: string;
  region: string;
  job_category: string;
  required_experience: number;
  score: number;
};

export type SeniorKpi = {
  senior_id: string;
  name: string;
  region: string;
  job_category: string;
  years_experience: number;
  created_at: string;
  best_score: number;
  matched_jobs: number;
};

export const REGIONS = ["서울", "경기", "인천", "부산", "대구", "광주", "대전", "기타"];
export const JOB_CATEGORIES = ["사무", "운전", "조리", "경비", "돌봄", "물류", "미화", "기타"];
