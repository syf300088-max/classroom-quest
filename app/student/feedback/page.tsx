import { FeedbackForm } from "@/components/feedback-form";
import { getCurrentUserProfile } from "@/lib/auth";

export default async function StudentFeedbackPage() {
  const { supabase, user } = await getCurrentUserProfile();
  const { data: courses } = await supabase.from("courses").select("id, title").order("created_at", { ascending: false });

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold">提交反馈</h1>
      <p className="mt-2 text-sm text-ink/65">把卡住的题目、课程建议或学习感受发给老师。</p>
      <FeedbackForm studentId={user.id} courses={courses ?? []} />
    </main>
  );
}
