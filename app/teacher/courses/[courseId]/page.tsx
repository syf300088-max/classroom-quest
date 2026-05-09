import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { LevelForm } from "@/components/level-form";
import { LevelManager } from "@/components/level-manager";

export default async function TeacherCoursePage({ params }: { params: { courseId: string } }) {
  const { supabase } = await requireRole("teacher");
  const { data: course } = await supabase
    .from("courses")
    .select("id, title, description, levels(id, title, sort_order, questions(id))")
    .eq("id", params.courseId)
    .order("sort_order", { referencedTable: "levels", ascending: true })
    .single();

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link className="text-sm font-semibold text-coral" href="/teacher">
        返回工作台
      </Link>
      <h1 className="mt-4 text-3xl font-bold">{course?.title}</h1>
      <p className="mt-2 text-sm text-ink/65">{course?.description}</p>

      <section className="mt-8 rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <h2 className="mb-4 text-xl font-semibold">创建关卡</h2>
        <LevelForm courseId={params.courseId} />
      </section>

      <section className="mt-8">
        <h2 className="mb-4 text-xl font-semibold">关卡列表</h2>
        <LevelManager levels={course?.levels ?? []} />
      </section>
    </main>
  );
}
