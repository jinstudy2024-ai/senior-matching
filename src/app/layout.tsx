import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "상상우리 시니어 매칭",
  description: "시니어 ↔ 일자리 자동 매칭 시스템",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen">
        <header className="bg-white border-b-2 border-slate-200">
          <div className="mx-auto max-w-6xl px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <Link href="/" className="text-senior-xl font-extrabold text-brand">
              상상우리 매칭
            </Link>
            <nav className="flex gap-3 text-senior-base font-semibold">
              <Link href="/register" className="rounded-xl px-4 py-2 hover:bg-brand-light">
                시니어 등록
              </Link>
              <Link href="/recommendations" className="rounded-xl px-4 py-2 hover:bg-brand-light">
                추천 일자리
              </Link>
              <Link href="/admin" className="rounded-xl px-4 py-2 bg-slate-900 text-white hover:bg-slate-700">
                담당자 대시보드
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
        <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">
          © 상상우리 시니어 매칭 데모
        </footer>
      </body>
    </html>
  );
}
