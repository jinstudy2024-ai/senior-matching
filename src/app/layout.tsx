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
      <body className="min-h-screen bg-white">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-[600px] px-6 py-5 flex items-center justify-between gap-4">
            <Link href="/" className="text-senior-lg font-extrabold text-brand">
              상상우리 매칭
            </Link>
            <Link
              href="/admin"
              className="text-base font-semibold text-slate-600 hover:text-slate-900"
            >
              담당자
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-[600px] px-6 py-10">{children}</main>
        <footer className="mx-auto max-w-[600px] px-6 py-8 text-center text-base text-slate-500">
          © 상상우리 시니어 매칭
        </footer>
      </body>
    </html>
  );
}
