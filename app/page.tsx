import Link from "next/link";
import { ArrowRight, BookOpen, ClipboardList } from "lucide-react";

export default function HomePage() {
  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:py-16">
      <section className="flex flex-col justify-center">
        <p className="mb-3 text-sm font-semibold text-coral">MVP</p>
        <h1 className="max-w-3xl text-4xl font-bold leading-tight text-ink sm:text-5xl">
          把课堂知识拆成一关一关，学生边答边通关
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-ink/70">
          学生选择课程进入关卡答题，教师创建课程、维护题目，并查看完成情况与反馈。
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/student"
            className="focus-ring inline-flex items-center justify-center rounded-md bg-coral px-5 py-3 font-semibold text-white shadow-soft"
          >
            进入学生端
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
          <Link
            href="/teacher"
            className="focus-ring inline-flex items-center justify-center rounded-md border border-ink/15 px-5 py-3 font-semibold text-ink"
          >
            进入教师端
          </Link>
        </div>
      </section>

      <section className="grid gap-4">
        <div className="rounded-lg border border-ink/10 bg-white p-6 shadow-soft">
          <BookOpen className="h-7 w-7 text-moss" />
          <h2 className="mt-4 text-xl font-semibold">学生通关</h2>
          <p className="mt-2 text-sm leading-6 text-ink/65">课程、关卡、答题、解析、成绩记录形成完整闭环。</p>
        </div>
        <div className="rounded-lg border border-ink/10 bg-white p-6 shadow-soft">
          <ClipboardList className="h-7 w-7 text-gold" />
          <h2 className="mt-4 text-xl font-semibold">教师管理</h2>
          <p className="mt-2 text-sm leading-6 text-ink/65">教师可以维护课程内容，并查看学生完成情况和反馈。</p>
        </div>
      </section>
    </main>
  );
}
