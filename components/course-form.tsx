"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export function CourseForm({ teacherId }: { teacherId: string }) {
  const router = useRouter();
  const supabase = createBrowserSupabaseClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    const { error } = await supabase.from("courses").insert({
      teacher_id: teacherId,
      title,
      description
    });
    setSaving(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    setTitle("");
    setDescription("");
    router.refresh();
  }

  return (
    <form className="grid gap-4 sm:grid-cols-[1fr_1.4fr_auto] sm:items-end" onSubmit={submit}>
      <label className="grid gap-2 text-sm font-medium">
        课程名称
        <input className="focus-ring rounded-md border border-ink/15 px-3 py-2" required value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <label className="grid gap-2 text-sm font-medium">
        课程简介
        <input className="focus-ring rounded-md border border-ink/15 px-3 py-2" value={description} onChange={(event) => setDescription(event.target.value)} />
      </label>
      <button className="focus-ring rounded-md bg-coral px-4 py-2 font-semibold text-white disabled:opacity-60" disabled={saving}>
        {saving ? "创建中..." : "创建"}
      </button>
      {message ? <p className="sm:col-span-3 rounded-md bg-gold/15 px-3 py-2 text-sm text-ink/75">{message}</p> : null}
    </form>
  );
}
