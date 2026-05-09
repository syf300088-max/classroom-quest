import { getCurrentUserProfile } from "@/lib/auth";
import { QuizRunner } from "@/components/quiz-runner";

export default async function LevelQuizPage({ params }: { params: { levelId: string } }) {
  const { supabase, user } = await getCurrentUserProfile();
  const { data: level } = await supabase
    .from("levels")
    .select("id, title, course_id, courses(id, title), questions(id, type, prompt, image_url, options, correct_answer, explanation, sort_order)")
    .eq("id", params.levelId)
    .order("sort_order", { referencedTable: "questions", ascending: true })
    .single();
  const { data: existingAttempt } = await supabase
    .from("attempts")
    .select("id, score, total_questions, correct_count, answers, created_at")
    .eq("level_id", params.levelId)
    .eq("student_id", user.id)
    .maybeSingle();
  const { data: rankRows } = await supabase.rpc("get_level_rank", { p_level_id: params.levelId });
  const rankInfo = Array.isArray(rankRows) ? rankRows[0] ?? null : null;

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <QuizRunner studentId={user.id} level={level} existingAttempt={existingAttempt} initialRankInfo={rankInfo} />
    </main>
  );
}
