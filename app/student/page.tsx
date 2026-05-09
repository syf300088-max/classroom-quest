import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { getCurrentUserProfile } from "@/lib/auth";

export default async function StudentCoursesPage() {
  const { supabase, user } = await getCurrentUserProfile();
  const { data: courses } = await supabase
    .from("courses")
    .select("id, title, description, levels(id)")
    .order("created_at", { ascending: false });
  const { data: attempts } = await supabase.from("attempts").select("score").eq("student_id", user.id);
  const completedCount = attempts?.length ?? 0;
  const totalAccuracy = completedCount ? Math.round((attempts ?? []).reduce((sum, attempt) => sum + Number(attempt.score), 0) / completedCount) : 0;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">选择课程</h1>
          <p className="mt-2 text-sm text-ink/65">从一个课程开始，逐关完成课堂知识挑战。</p>
        </div>
        <Link className="rounded-md border border-ink/15 px-4 py-2 text-sm font-semibold" href="/student/feedback">
          提交反馈
        </Link>
      </div>

      <section className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
          <p className="text-sm text-ink/60">我的通关数量</p>
          <p className="mt-2 text-3xl font-bold text-moss">{completedCount}</p>
        </div>
        <div className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
          <p className="text-sm text-ink/60">我的总正确率</p>
          <p className="mt-2 text-3xl font-bold text-coral">{totalAccuracy}%</p>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses?.map((course) => (
          <Link key={course.id} href={`/student/courses/${course.id}`} className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft transition hover:-translate-y-0.5">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-xl font-semibold">{course.title}</h2>
              <ArrowRight className="h-5 w-5 text-coral" />
            </div>
            <p className="mt-3 min-h-12 text-sm leading-6 text-ink/65">{course.description || "暂无课程简介"}</p>
            <p className="mt-4 inline-flex items-center text-sm font-medium text-moss">
              <CheckCircle2 className="mr-1 h-4 w-4" />
              {course.levels?.length ?? 0} 个关卡
            </p>
          </Link>
        ))}
      </div>

      {!courses?.length ? (
        <div className="rounded-lg border border-dashed border-ink/20 bg-white p-8 text-center text-ink/60">还没有课程，请等待教师创建。</div>
      ) : null}
    </main>
  );
}
