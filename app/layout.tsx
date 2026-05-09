import type { Metadata } from "next";
import Link from "next/link";
import { BookOpenCheck, GraduationCap, LayoutDashboard } from "lucide-react";
import { AccountStatus } from "@/components/account-status";
import "./globals.css";

export const metadata: Metadata = {
  title: "课堂知识通关游戏",
  description: "面向课堂的知识关卡答题 MVP"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="min-h-screen">
          <header className="border-b border-ink/10 bg-paper/95">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
              <Link href="/" className="flex items-center gap-2 font-semibold text-ink">
                <BookOpenCheck className="h-6 w-6 text-coral" />
                课堂知识通关游戏
              </Link>
              <nav className="flex items-center gap-2 text-sm">
                <Link className="rounded-md px-3 py-2 text-ink/75 hover:bg-ink/5" href="/student">
                  <GraduationCap className="mr-1 inline h-4 w-4" />
                  学生端
                </Link>
                <Link className="rounded-md px-3 py-2 text-ink/75 hover:bg-ink/5" href="/teacher">
                  <LayoutDashboard className="mr-1 inline h-4 w-4" />
                  教师端
                </Link>
                <AccountStatus />
              </nav>
            </div>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
