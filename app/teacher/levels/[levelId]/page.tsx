import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { QuestionForm } from "@/components/question-form";
import { QuestionManager } from "@/components/question-manager";

export default async function TeacherLevelPage({ params }: { params: { levelId: string } }) {
  const { supabase } = await requireRole("teacher");
  const { data: level } = await supabase
    .from("levels")
    .select("id, title, course_id, courses(id, title), questions(id, type, prompt, image_url, options, correct_answer, explanation, sort_order)")
    .eq("id", params.levelId)
    .order("sort_order", { referencedTable: "questions", ascending: true })
    .single();

  const course = Array.isArray(level?.courses) ? level?.courses[0] : level?.courses;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link className="text-sm font-semibold text-coral" href={`/teacher/courses/${level?.course_id ?? ""}`}>
        返回课程
      </Link>
      <p className="mt-4 text-sm font-semibold text-moss">{course?.title}</p>
      <h1 className="mt-1 text-3xl font-bold">{level?.title}</h1>

      <section className="mt-8 rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <h2 className="mb-4 text-xl font-semibold">添加题目</h2>
        <QuestionForm levelId={params.levelId} />
      </section>

      <section className="mt-8">
        <h2 className="mb-4 text-xl font-semibold">题目列表</h2>
        <QuestionManager levelId={params.levelId} questions={level?.questions ?? []} />
      </section>
    </main>
  );
}
