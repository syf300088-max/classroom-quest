import Link from "next/link";
import { ArrowRight, Trophy } from "lucide-react";
import { getCurrentUserProfile } from "@/lib/auth";

export default async function StudentCourseDetailPage({ params }: { params: { courseId: string } }) {
  const { supabase, user } = await getCurrentUserProfile();
  const { data: course } = await supabase
    .from("courses")
    .select("id, title, description, levels(id, title, sort_order, attempts(id, score, created_at, student_id))")
    .eq("id", params.courseId)
    .order("sort_order", { referencedTable: "levels", ascending: true })
    .single();

  const levels = course?.levels ?? [];

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link className="text-sm font-semibold text-coral" href="/student">
        返回课程
      </Link>
      <h1 className="mt-4 text-3xl font-bold">{course?.title ?? "课程"}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/65">{course?.description}</p>

      <div className="mt-8 grid gap-4">
        {levels.map((level, index) => {
          const bestAttempt = level.attempts
            ?.filter((attempt) => attempt.student_id === user.id)
            .sort((a, b) => Number(b.score) - Number(a.score))[0];

          return (
            <Link key={level.id} href={`/student/levels/${level.id}`} className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-moss">第 {index + 1} 关</p>
                  <h2 className="mt-1 text-xl font-semibold">{level.title}</h2>
                </div>
                <div className="flex items-center gap-3">
                  {bestAttempt ? (
                    <span className="inline-flex items-center rounded-md bg-gold/15 px-3 py-2 text-sm font-semibold text-ink">
                      <Trophy className="mr-1 h-4 w-4 text-gold" />
                      最高 {Number(bestAttempt.score).toFixed(0)}%
                    </span>
                  ) : null}
                  <ArrowRight className="h-5 w-5 text-coral" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
