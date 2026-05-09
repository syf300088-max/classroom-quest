"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Pencil, Save, Trash2, X } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

type Level = {
  id: string;
  title: string;
  sort_order: number;
  questions?: { id: string }[];
};

export function LevelManager({ levels }: { levels: Level[] }) {
  const router = useRouter();
  const supabase = createBrowserSupabaseClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, { title: string; sort_order: number }>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  function startEdit(level: Level) {
    setMessage("");
    setEditingId(level.id);
    setDrafts((current) => ({
      ...current,
      [level.id]: {
        title: level.title,
        sort_order: level.sort_order
      }
    }));
  }

  async function saveLevel(levelId: string, event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const draft = drafts[levelId];
    if (!draft) return;
    setBusyId(levelId);
    setMessage("");
    const { error } = await supabase.from("levels").update(draft).eq("id", levelId);
    setBusyId(null);
    if (error) {
      setMessage(error.message);
      return;
    }
    setEditingId(null);
    router.refresh();
  }

  async function deleteLevel(levelId: string) {
    if (!window.confirm("确定删除这个关卡吗？关卡下的题目和记录也会一起删除。")) return;
    setBusyId(levelId);
    setMessage("");
    const { error } = await supabase.from("levels").delete().eq("id", levelId);
    setBusyId(null);
    if (error) {
      setMessage(error.message);
      return;
    }
    router.refresh();
  }

  async function moveLevel(index: number, direction: -1 | 1) {
    const current = levels[index];
    const target = levels[index + direction];
    if (!current || !target) return;
    setBusyId(current.id);
    setMessage("");
    const { error: firstError } = await supabase.from("levels").update({ sort_order: target.sort_order }).eq("id", current.id);
    const { error: secondError } = await supabase.from("levels").update({ sort_order: current.sort_order }).eq("id", target.id);
    setBusyId(null);
    if (firstError || secondError) {
      setMessage(firstError?.message ?? secondError?.message ?? "排序失败。");
      return;
    }
    router.refresh();
  }

  function updateDraft(levelId: string, patch: Partial<Level>) {
    setDrafts((current) => ({
      ...current,
      [levelId]: {
        ...current[levelId],
        ...patch
      }
    }));
  }

  return (
    <div className="grid gap-4">
      {message ? <p className="rounded-md bg-gold/15 px-3 py-2 text-sm text-ink/75">{message}</p> : null}
      {levels.map((level, index) => {
        const draft = drafts[level.id];
        const editing = editingId === level.id && draft;

        if (editing) {
          return (
            <form key={level.id} className="rounded-lg border border-coral/30 bg-white p-5 shadow-soft" onSubmit={(event) => saveLevel(level.id, event)}>
              <div className="grid gap-4 sm:grid-cols-[1fr_140px_auto] sm:items-end">
                <label className="grid gap-2 text-sm font-medium">
                  关卡名称
                  <input className="focus-ring rounded-md border border-ink/15 px-3 py-2" required value={draft.title} onChange={(event) => updateDraft(level.id, { title: event.target.value })} />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  排序
                  <input className="focus-ring rounded-md border border-ink/15 px-3 py-2" min={1} type="number" value={draft.sort_order} onChange={(event) => updateDraft(level.id, { sort_order: Number(event.target.value) })} />
                </label>
                <div className="flex gap-2">
                  <button className="rounded-md bg-coral px-3 py-2 text-sm font-semibold text-white disabled:opacity-60" disabled={busyId === level.id}>
                    <Save className="mr-1 inline h-4 w-4" />
                    保存
                  </button>
                  <button className="rounded-md border border-ink/15 px-3 py-2 text-sm font-semibold" type="button" onClick={() => setEditingId(null)}>
                    <X className="mr-1 inline h-4 w-4" />
                    取消
                  </button>
                </div>
              </div>
            </form>
          );
        }

        return (
          <article key={level.id} className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <Link className="min-w-0 flex-1" href={`/teacher/levels/${level.id}`}>
                <p className="text-sm font-semibold text-moss">第 {index + 1} 关</p>
                <h3 className="mt-1 text-lg font-semibold">{level.title}</h3>
                <p className="mt-2 text-sm text-ink/65">{level.questions?.length ?? 0} 道题</p>
              </Link>
              <div className="flex flex-wrap gap-2">
                <button className="rounded-md border border-ink/15 px-3 py-2 text-sm font-semibold disabled:opacity-40" disabled={index === 0 || busyId === level.id} type="button" onClick={() => moveLevel(index, -1)}>
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button className="rounded-md border border-ink/15 px-3 py-2 text-sm font-semibold disabled:opacity-40" disabled={index === levels.length - 1 || busyId === level.id} type="button" onClick={() => moveLevel(index, 1)}>
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button className="rounded-md border border-ink/15 px-3 py-2 text-sm font-semibold" type="button" onClick={() => startEdit(level)}>
                  <Pencil className="mr-1 inline h-4 w-4" />
                  编辑
                </button>
                <button className="rounded-md border border-coral/30 px-3 py-2 text-sm font-semibold text-coral disabled:opacity-60" disabled={busyId === level.id} type="button" onClick={() => deleteLevel(level.id)}>
                  <Trash2 className="mr-1 inline h-4 w-4" />
                  删除
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
