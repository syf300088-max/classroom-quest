"use client";

import { useState } from "react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export function FeedbackForm({ studentId, courses }: { studentId: string; courses: { id: string; title: string }[] }) {
  const supabase = createBrowserSupabaseClient();
  const [courseId, setCourseId] = useState("");
  const [content, setContent] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    const { error } = await supabase.from("feedback").insert({
      student_id: studentId,
      course_id: courseId || null,
      content
    });
    setSaving(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    setContent("");
    setMessage("反馈已提交。");
  }

  return (
    <form className="mt-6 grid gap-4 rounded-lg border border-ink/10 bg-white p-5 shadow-soft" onSubmit={submit}>
      <label className="grid gap-2 text-sm font-medium">
        关联课程
        <select className="focus-ring rounded-md border border-ink/15 px-3 py-2" value={courseId} onChange={(event) => setCourseId(event.target.value)}>
          <option value="">不关联具体课程</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.title}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-medium">
        反馈内容
        <textarea className="focus-ring min-h-36 rounded-md border border-ink/15 px-3 py-2" required value={content} onChange={(event) => setContent(event.target.value)} />
      </label>
      {message ? <p className="rounded-md bg-gold/15 px-3 py-2 text-sm text-ink/75">{message}</p> : null}
      <button className="focus-ring rounded-md bg-coral px-4 py-3 font-semibold text-white disabled:opacity-60" disabled={saving}>
        {saving ? "提交中..." : "提交反馈"}
      </button>
    </form>
  );
}
