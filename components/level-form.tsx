"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export function LevelForm({ courseId }: { courseId: string }) {
  const router = useRouter();
  const supabase = createBrowserSupabaseClient();
  const [title, setTitle] = useState("");
  const [sortOrder, setSortOrder] = useState(1);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    const { error } = await supabase.from("levels").insert({
      course_id: courseId,
      title,
      sort_order: sortOrder
    });
    setSaving(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    setTitle("");
    setSortOrder((current) => current + 1);
    router.refresh();
  }

  return (
    <form className="grid gap-4 sm:grid-cols-[1fr_140px_auto] sm:items-end" onSubmit={submit}>
      <label className="grid gap-2 text-sm font-medium">
        关卡名称
        <input className="focus-ring rounded-md border border-ink/15 px-3 py-2" required value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <label className="grid gap-2 text-sm font-medium">
        排序
        <input className="focus-ring rounded-md border border-ink/15 px-3 py-2" type="number" min={1} value={sortOrder} onChange={(event) => setSortOrder(Number(event.target.value))} />
      </label>
      <button className="focus-ring rounded-md bg-coral px-4 py-2 font-semibold text-white disabled:opacity-60" disabled={saving}>
        {saving ? "创建中..." : "创建"}
      </button>
      {message ? <p className="sm:col-span-3 rounded-md bg-gold/15 px-3 py-2 text-sm text-ink/75">{message}</p> : null}
    </form>
  );
}
