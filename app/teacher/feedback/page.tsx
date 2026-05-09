import Link from "next/link";
import { requireRole } from "@/lib/auth";

export default async function TeacherFeedbackPage() {
  const { supabase } = await requireRole("teacher");
  const { data: feedback } = await supabase
    .from("feedback")
    .select("id, content, created_at, profiles(full_name), courses(title), levels(title)")
    .order("created_at", { ascending: false });

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link className="text-sm font-semibold text-coral" href="/teacher">
        返回工作台
      </Link>
      <h1 className="mt-4 text-3xl font-bold">学生反馈</h1>

      <div className="mt-6 grid gap-4">
        {feedback?.map((item) => {
          const profile = Array.isArray(item.profiles) ? item.profiles[0] : item.profiles;
          const course = Array.isArray(item.courses) ? item.courses[0] : item.courses;
          const level = Array.isArray(item.levels) ? item.levels[0] : item.levels;

          return (
            <article key={item.id} className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-semibold">{profile?.full_name ?? "学生"}</p>
                <p className="text-sm text-ink/60">{new Date(item.created_at).toLocaleString("zh-CN")}</p>
              </div>
              <p className="mt-3 leading-7">{item.content}</p>
              <p className="mt-4 text-sm text-ink/60">
                {course?.title ?? "未关联课程"}
                {level?.title ? ` / ${level.title}` : ""}
              </p>
            </article>
          );
        })}
        {!feedback?.length ? <div className="rounded-lg border border-dashed border-ink/20 bg-white p-8 text-center text-ink/60">暂无学生反馈。</div> : null}
      </div>
    </main>
  );
}
