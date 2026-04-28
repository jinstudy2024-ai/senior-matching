import { test, expect, Page } from "@playwright/test";

const SENIOR_ID = "11111111-1111-1111-1111-111111111111";
const JOB_ID = "22222222-2222-2222-2222-222222222222";

type SeniorOverrides = Partial<{
  name: string;
  age: number;
  region: string;
  job_category: string;
  years_experience: number;
}>;

function buildSenior(overrides: SeniorOverrides = {}) {
  return {
    id: SENIOR_ID,
    name: "홍길동",
    age: 65,
    region: "서울",
    job_category: "사무",
    years_experience: 3,
    created_at: new Date().toISOString(),
    ...overrides,
  };
}

function buildJob(overrides: Partial<{ required_experience: number }> = {}) {
  return {
    id: JOB_ID,
    title: "사무 보조",
    company: "행복상사",
    region: "서울",
    job_category: "사무",
    required_experience: 0,
    created_at: new Date().toISOString(),
    ...overrides,
  };
}

/**
 * Supabase REST/RPC 호출을 가로채서 정해진 응답으로 돌려준다.
 * - POST /rest/v1/seniors            → insert 결과로 senior 한 건
 * - POST /rest/v1/rpc/run_matching   → 빈 응답
 * - GET  /rest/v1/seniors?...        → 등록된 시니어 목록
 * - GET  /rest/v1/matches?...        → 매칭 결과 (jobs join 포함)
 */
async function mockSupabase(
  page: Page,
  opts: { senior: ReturnType<typeof buildSenior>; matches: { score: number; job: ReturnType<typeof buildJob> }[] }
) {
  await page.route("**/rest/v1/seniors**", async (route) => {
    const req = route.request();
    if (req.method() === "POST") {
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify(opts.senior),
      });
      return;
    }
    // GET (목록)
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([opts.senior]),
    });
  });

  await page.route("**/rest/v1/rpc/run_matching**", async (route) => {
    await route.fulfill({
      status: 204,
      contentType: "application/json",
      body: "",
    });
  });

  await page.route("**/rest/v1/matches**", async (route) => {
    const body = opts.matches.map((m) => ({ score: m.score, jobs: m.job }));
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  });
}

test.describe("시니어 등록 → 추천 플로우", () => {
  test("정상 시나리오: 등록하면 추천 페이지에서 매칭 결과가 보인다", async ({ page }) => {
    const senior = buildSenior({ name: "김영수", years_experience: 5 });
    const job = buildJob({ title: "주차 안내원", company: "스마트파킹", required_experience: 2 });
    await mockSupabase(page, { senior, matches: [{ score: 5, job }] });

    await page.goto("/register");
    await page.getByLabel("이름").fill(senior.name);
    await page.getByLabel("나이").fill(String(senior.age));
    await page.getByLabel("지역").selectOption(senior.region);
    await page.getByLabel("희망 직종").selectOption(senior.job_category);
    await page.getByLabel("관련 경력 (년)").fill(String(senior.years_experience));

    await page.getByRole("button", { name: /등록하고 추천받기/ }).click();

    await expect(page).toHaveURL(new RegExp(`/recommendations\\?senior=${senior.id}`));
    await expect(page.getByRole("heading", { name: "추천 일자리" })).toBeVisible();
    await expect(page.getByRole("heading", { name: job.title })).toBeVisible();
    await expect(page.getByText(job.company)).toBeVisible();
    await expect(page.getByText("매칭 결과", { exact: false })).toContainText("(1건)");
    await expect(page.getByText("5점")).toBeVisible();
  });

  test("실패 시나리오: 빈 폼을 제출하면 오류 메시지가 뜬다", async ({ page }) => {
    await mockSupabase(page, { senior: buildSenior(), matches: [] });

    await page.goto("/register");

    // HTML5 native validation을 우회해 앱의 자체 검증 로직(빨간 오류 박스)을 검증한다.
    await page.evaluate(() => {
      const form = document.querySelector("form");
      if (form) form.setAttribute("novalidate", "true");
    });

    await page.getByRole("button", { name: /등록하고 추천받기/ }).click();

    await expect(page.getByText("이름을 입력해 주세요.")).toBeVisible();
    // 페이지 이동이 일어나지 않았어야 한다.
    await expect(page).toHaveURL(/\/register$/);
  });

  test("엣지 케이스: 경력 0년으로 등록해도 매칭 결과가 정상적으로 나온다", async ({ page }) => {
    const senior = buildSenior({ name: "박순자", years_experience: 0 });
    const job = buildJob({
      title: "복지관 안내",
      company: "행복복지관",
      required_experience: 0,
    });
    await mockSupabase(page, { senior, matches: [{ score: 4, job }] });

    await page.goto("/register");
    await page.getByLabel("이름").fill(senior.name);
    await page.getByLabel("나이").fill(String(senior.age));
    await page.getByLabel("지역").selectOption(senior.region);
    await page.getByLabel("희망 직종").selectOption(senior.job_category);
    // 경력 입력란을 비워둔다 → 앱이 0으로 처리해야 한다.
    await page.getByLabel("관련 경력 (년)").fill("");

    await page.getByRole("button", { name: /등록하고 추천받기/ }).click();

    await expect(page).toHaveURL(new RegExp(`/recommendations\\?senior=${senior.id}`));
    // 시니어 정보 카드의 "경력" 항목 값이 "0년"으로 렌더링되었는지 확인.
    // (select의 option 텍스트와 충돌하지 않도록 exact 매칭 사용)
    await expect(page.getByText("0년", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: job.title })).toBeVisible();
    await expect(page.getByText("매칭 결과", { exact: false })).toContainText("(1건)");
    await expect(page.getByText(/매칭된 일자리가 없습니다/)).toHaveCount(0);
  });
});
