"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Save, Trash2, X } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

type Course = {
  id: string;
  title: string;
  description: string | null;
  levels?: { id: string }[];
};

export function CourseManager({ courses }: { courses: Course[] }) {
  const router = useRouter();
  const supabase = createBrowserSupabaseClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, { title: string; description: string }>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  function startEdit(course: Course) {
    setMessage("");
    setEditingId(course.id);
    setDrafts((current) => ({
      ...current,
      [course.id]: {
        title: course.title,
        description: course.description ?? ""
      }
    }));
  }

  function updateDraft(courseId: string, patch: Partial<{ title: string; description: string }>) {
    setDrafts((current) => ({
      ...current,
      [courseId]: {
        ...current[courseId],
        ...patch
      }
    }));
  }

  async function saveCourse(courseId: string, event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const draft = drafts[courseId];
    if (!draft) return;
    setBusyId(courseId);
    setMessage("");
    const { error } = await supabase.from("courses").update(draft).eq("id", courseId);
    setBusyId(null);
    if (error) {
      setMessage(error.message);
      return;
    }
    setEditingId(null);
    router.refresh();
  }

  async function deleteCourse(courseId: string) {
    if (!window.confirm("确定删除这个课程吗？课程下的关卡、题目和记录也会一起删除。")) return;
    setBusyId(courseId);
    setMessage("");
    const { error } = await supabase.from("courses").delete().eq("id", courseId);
    setBusyId(null);
    if (error) {
      setMessage(error.message);
      return;
    }
    router.refresh();
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {message ? <p className="rounded-md bg-gold/15 px-3 py-2 text-sm text-ink/75 sm:col-span-2 lg:col-span-3">{message}</p> : null}
      {courses.map((course) => {
        const draft = drafts[course.id];
        const editing = editingId === course.id && draft;

        if (editing) {
          return (
            <form key={course.id} className="rounded-lg border border-coral/30 bg-white p-5 shadow-soft" onSubmit={(event) => saveCourse(course.id, event)}>
              <label className="grid gap-2 text-sm font-medium">
                课程名称
                <input className="focus-ring rounded-md border border-ink/15 px-3 py-2" required value={draft.title} onChange={(event) => updateDraft(course.id, { title: event.target.value })} />
              </label>
              <label className="mt-4 grid gap-2 text-sm font-medium">
                课程简介
                <textarea className="focus-ring min-h-24 rounded-md border border-ink/15 px-3 py-2" value={draft.description} onChange={(event) => updateDraft(course.id, { description: event.target.value })} />
              </label>
              <div className="mt-4 flex gap-2">
                <button className="rounded-md bg-coral px-3 py-2 text-sm font-semibold text-white disabled:opacity-60" disabled={busyId === course.id}>
                  <Save className="mr-1 inline h-4 w-4" />
                  保存
                </button>
                <button className="rounded-md border border-ink/15 px-3 py-2 text-sm font-semibold" type="button" onClick={() => setEditingId(null)}>
                  <X className="mr-1 inline h-4 w-4" />
                  取消
                </button>
              </div>
            </form>
          );
        }

        return (
          <article key={course.id} className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
            <Link href={`/teacher/courses/${course.id}`}>
              <h3 className="text-lg font-semibold">{course.title}</h3>
              <p className="mt-2 min-h-12 text-sm leading-6 text-ink/65">{course.description || "暂无课程简介"}</p>
              <p className="mt-4 text-sm font-medium text-moss">{course.levels?.length ?? 0} 个关卡</p>
            </Link>
            <div className="mt-4 flex gap-2">
              <button className="rounded-md border border-ink/15 px-3 py-2 text-sm font-semibold" type="button" onClick={() => startEdit(course)}>
                <Pencil className="mr-1 inline h-4 w-4" />
                编辑
              </button>
              <button className="rounded-md border border-coral/30 px-3 py-2 text-sm font-semibold text-coral disabled:opacity-60" disabled={busyId === course.id} type="button" onClick={() => deleteCourse(course.id)}>
                <Trash2 className="mr-1 inline h-4 w-4" />
                删除
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
