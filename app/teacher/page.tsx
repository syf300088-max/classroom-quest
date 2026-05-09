import Link from "next/link";
import { BarChart3, MessageSquareText, Plus } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { CourseForm } from "@/components/course-form";
import { CourseManager } from "@/components/course-manager";

export default async function TeacherDashboardPage() {
  const { supabase, profile } = await requireRole("teacher");
  const { data: courses } = await supabase
    .from("courses")
    .select("id, title, description, levels(id)")
    .eq("teacher_id", profile.id)
    .order("created_at", { ascending: false });

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">教师工作台</h1>
          <p className="mt-2 text-sm text-ink/65">创建课程与关卡，查看学生完成情况和反馈。</p>
        </div>
        <div className="flex gap-2">
          <Link className="rounded-md border border-ink/15 px-4 py-2 text-sm font-semibold" href="/teacher/progress">
            <BarChart3 className="mr-1 inline h-4 w-4" />
            完成情况
          </Link>
          <Link className="rounded-md border border-ink/15 px-4 py-2 text-sm font-semibold" href="/teacher/feedback">
            <MessageSquareText className="mr-1 inline h-4 w-4" />
            学生反馈
          </Link>
        </div>
      </div>

      <section className="mb-8 rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <div className="mb-4 flex items-center gap-2">
          <Plus className="h-5 w-5 text-coral" />
          <h2 className="text-xl font-semibold">创建课程</h2>
        </div>
        <CourseForm teacherId={profile.id} />
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold">我的课程</h2>
        <CourseManager courses={courses ?? []} />
      </section>
    </main>
  );
}
