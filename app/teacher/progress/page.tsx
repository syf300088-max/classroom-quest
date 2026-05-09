import Link from "next/link";
import { requireRole } from "@/lib/auth";
import type { Json } from "@/lib/database.types";

type SavedAnswer = {
  questionId: string;
  attempts: string[];
  correctAnswer: string;
  isCorrect: boolean;
};

function normalizeSavedAnswers(answers: Json): SavedAnswer[] {
  return Array.isArray(answers)
    ? answers.filter((item): item is SavedAnswer => {
        if (!item || typeof item !== "object" || Array.isArray(item)) return false;
        return "questionId" in item && "attempts" in item && "correctAnswer" in item;
      })
    : [];
}

export default async function TeacherProgressPage() {
  const { supabase } = await requireRole("teacher");
  const { data: attempts } = await supabase
    .from("attempts")
    .select("id, score, correct_count, total_questions, answers, created_at, profiles(full_name), levels(title, courses(title), questions(id, prompt, sort_order))")
    .order("created_at", { ascending: false });

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link className="text-sm font-semibold text-coral" href="/teacher">
        返回工作台
      </Link>
      <h1 className="mt-4 text-3xl font-bold">学生完成情况</h1>
      <div className="mt-6 overflow-hidden rounded-lg border border-ink/10 bg-white shadow-soft">
        <div className="hidden grid-cols-[1fr_1fr_1fr_120px_160px] gap-4 border-b border-ink/10 bg-ink/5 px-4 py-3 text-sm font-semibold sm:grid">
          <span>学生</span>
          <span>课程</span>
          <span>关卡</span>
          <span>正确率</span>
          <span>时间</span>
        </div>
        {attempts?.map((attempt) => {
          const level = Array.isArray(attempt.levels) ? attempt.levels[0] : attempt.levels;
          const course = Array.isArray(level?.courses) ? level?.courses[0] : level?.courses;
          const profile = Array.isArray(attempt.profiles) ? attempt.profiles[0] : attempt.profiles;

          return (
            <div key={attempt.id} className="border-b border-ink/10 px-4 py-4 text-sm last:border-b-0">
              <div className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_120px_160px] sm:gap-4">
                <span className="font-medium">{profile?.full_name ?? "学生"}</span>
                <span>{course?.title ?? "-"}</span>
                <span>{level?.title ?? "-"}</span>
                <span className="font-semibold text-moss">{Number(attempt.score).toFixed(0)}%</span>
                <span className="text-ink/60">{new Date(attempt.created_at).toLocaleString("zh-CN")}</span>
              </div>
              <div className="mt-4 grid gap-2 rounded-md bg-ink/5 p-3">
                {normalizeSavedAnswers(attempt.answers).map((answer, index) => {
                  const questions = Array.isArray(level?.questions) ? level?.questions : [];
                  const question = questions.find((item) => item.id === answer.questionId);
                  return (
                    <div key={answer.questionId} className="grid gap-1 border-b border-ink/10 pb-2 last:border-b-0 last:pb-0 sm:grid-cols-[80px_1fr_120px_160px]">
                      <span className="font-semibold">题 {index + 1}</span>
                      <span className="text-ink/70">{question?.prompt ?? "题目"}</span>
                      <span className={answer.attempts.length === 1 ? "font-semibold text-moss" : "font-semibold text-coral"}>
                        第 {answer.attempts.length} 次答对
                      </span>
                      <span className="text-ink/60">
                        首选 {answer.attempts[0] ?? "-"} / 答案 {answer.correctAnswer}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
        {!attempts?.length ? <div className="p-8 text-center text-ink/60">暂无完成记录。</div> : null}
      </div>
    </main>
  );
}
