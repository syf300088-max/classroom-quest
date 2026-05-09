"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Pencil, Save, Trash2, X } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { Json, QuestionType } from "@/lib/database.types";
import { FIXED_OPTIONS, formatAnswer } from "@/lib/question-options";

type Question = {
  id: string;
  type: QuestionType;
  prompt: string;
  image_url: string | null;
  options: Json;
  correct_answer: string;
  explanation: string;
  sort_order: number;
};

function isSelected(answer: string, option: string) {
  return answer.split(",").map((item) => item.trim()).includes(option);
}

export function QuestionManager({ levelId, questions }: { levelId: string; questions: Question[] }) {
  const router = useRouter();
  const supabase = createBrowserSupabaseClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Pick<Question, "type" | "prompt" | "image_url" | "correct_answer" | "explanation" | "sort_order">>>({});
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  function startEdit(question: Question) {
    setMessage("");
    setEditingId(question.id);
    setDrafts((current) => ({
      ...current,
      [question.id]: {
        type: question.type,
        prompt: question.prompt,
        image_url: question.image_url,
        correct_answer: question.correct_answer,
        explanation: question.explanation,
        sort_order: question.sort_order
      }
    }));
  }

  async function uploadImage(questionId: string, form: HTMLFormElement) {
    const formData = new FormData(form);
    const imageFile = formData.get("imageFile");
    if (!(imageFile instanceof File) || imageFile.size === 0) {
      return drafts[questionId]?.image_url || null;
    }

    const safeName = imageFile.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const path = `${levelId}/${Date.now()}-${safeName}`;
    const { error } = await supabase.storage.from("question-images").upload(path, imageFile);
    if (error) {
      throw new Error(error.message);
    }
    const { data } = supabase.storage.from("question-images").getPublicUrl(path);
    return data.publicUrl;
  }

  async function saveQuestion(questionId: string, event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const draft = drafts[questionId];
    if (!draft) return;
    if (!draft.correct_answer) {
      setMessage("请选择正确答案。");
      return;
    }

    setBusyId(questionId);
    setMessage("");

    try {
      const imageUrl = await uploadImage(questionId, event.currentTarget);
      const { error } = await supabase
        .from("questions")
        .update({
          type: draft.type,
          prompt: draft.prompt,
          image_url: imageUrl,
          options: FIXED_OPTIONS,
          correct_answer: draft.correct_answer,
          explanation: draft.explanation,
          sort_order: draft.sort_order
        })
        .eq("id", questionId);

      if (error) throw new Error(error.message);
      setEditingId(null);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "保存失败。");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteQuestion(questionId: string) {
    if (!window.confirm("确定删除这道题吗？")) return;
    setBusyId(questionId);
    setMessage("");
    const { error } = await supabase.from("questions").delete().eq("id", questionId);
    setBusyId(null);
    if (error) {
      setMessage(error.message);
      return;
    }
    router.refresh();
  }

  async function moveQuestion(index: number, direction: -1 | 1) {
    const current = questions[index];
    const target = questions[index + direction];
    if (!current || !target) return;
    setBusyId(current.id);
    setMessage("");
    const { error: firstError } = await supabase.from("questions").update({ sort_order: target.sort_order }).eq("id", current.id);
    const { error: secondError } = await supabase.from("questions").update({ sort_order: current.sort_order }).eq("id", target.id);
    setBusyId(null);
    if (firstError || secondError) {
      setMessage(firstError?.message ?? secondError?.message ?? "排序失败。");
      return;
    }
    router.refresh();
  }

  function updateDraft(questionId: string, patch: Partial<Question>) {
    setDrafts((current) => ({
      ...current,
      [questionId]: {
        ...current[questionId],
        ...patch
      }
    }));
  }

  function toggleAnswer(questionId: string, option: string) {
    const draft = drafts[questionId];
    if (!draft) return;
    if (draft.type === "multiple_choice") {
      const items = draft.correct_answer.split(",").filter(Boolean);
      updateDraft(questionId, {
        correct_answer: items.includes(option) ? items.filter((item) => item !== option).join(",") : [...items, option].join(",")
      });
      return;
    }
    updateDraft(questionId, { correct_answer: option });
  }

  return (
    <div className="grid gap-4">
      {message ? <p className="rounded-md bg-gold/15 px-3 py-2 text-sm text-ink/75">{message}</p> : null}
      {questions.map((question, index) => {
        const draft = drafts[question.id];
        const editing = editingId === question.id && draft;

        if (editing) {
          return (
            <form key={question.id} className="rounded-lg border border-coral/30 bg-white p-5 shadow-soft" onSubmit={(event) => saveQuestion(question.id, event)}>
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="font-semibold">编辑题目 {index + 1}</h3>
                <button className="rounded-md border border-ink/15 px-3 py-2 text-sm font-semibold" type="button" onClick={() => setEditingId(null)}>
                  <X className="mr-1 inline h-4 w-4" />
                  取消
                </button>
              </div>

              <div className="grid gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-2 text-sm font-medium">
                    题型
                    <select
                      className="focus-ring rounded-md border border-ink/15 px-3 py-2"
                      value={draft.type}
                      onChange={(event) => updateDraft(question.id, { type: event.target.value as QuestionType, correct_answer: "" })}
                    >
                      <option value="single_choice">单选题</option>
                      <option value="multiple_choice">多选题</option>
                    </select>
                  </label>
                  <label className="grid gap-2 text-sm font-medium">
                    排序
                    <input
                      className="focus-ring rounded-md border border-ink/15 px-3 py-2"
                      min={1}
                      type="number"
                      value={draft.sort_order}
                      onChange={(event) => updateDraft(question.id, { sort_order: Number(event.target.value) })}
                    />
                  </label>
                </div>

                <label className="grid gap-2 text-sm font-medium">
                  题干
                  <textarea className="focus-ring min-h-24 rounded-md border border-ink/15 px-3 py-2" required value={draft.prompt} onChange={(event) => updateDraft(question.id, { prompt: event.target.value })} />
                </label>

                <label className="grid gap-2 text-sm font-medium">
                  更换题目图片
                  <input className="focus-ring rounded-md border border-ink/15 px-3 py-2" name="imageFile" type="file" accept="image/*" />
                </label>

                <label className="grid gap-2 text-sm font-medium">
                  图片链接
                  <input className="focus-ring rounded-md border border-ink/15 px-3 py-2" type="url" value={draft.image_url ?? ""} onChange={(event) => updateDraft(question.id, { image_url: event.target.value || null })} />
                </label>

                <fieldset className="grid gap-2 text-sm font-medium">
                  <legend>正确答案</legend>
                  <div className="grid grid-cols-4 gap-2">
                    {FIXED_OPTIONS.map((option) => {
                      const selected = isSelected(draft.correct_answer, option);
                      return (
                        <label key={option} className={`cursor-pointer rounded-md border px-3 py-3 text-center ${selected ? "border-coral bg-coral/10" : "border-ink/15"}`}>
                          <input
                            className="sr-only"
                            type={draft.type === "multiple_choice" ? "checkbox" : "radio"}
                            name={`answer-${question.id}`}
                            checked={selected}
                            value={option}
                            onChange={() => toggleAnswer(question.id, option)}
                          />
                          {option}
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <label className="grid gap-2 text-sm font-medium">
                  解析
                  <textarea className="focus-ring min-h-24 rounded-md border border-ink/15 px-3 py-2" value={draft.explanation} onChange={(event) => updateDraft(question.id, { explanation: event.target.value })} />
                </label>
              </div>

              <button className="focus-ring mt-5 rounded-md bg-coral px-4 py-3 font-semibold text-white disabled:opacity-60" disabled={busyId === question.id}>
                <Save className="mr-1 inline h-4 w-4" />
                {busyId === question.id ? "保存中..." : "保存修改"}
              </button>
            </form>
          );
        }

        return (
          <article key={question.id} className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-semibold">题目 {index + 1}</h3>
                <p className="mt-1 text-sm text-ink/60">{question.type === "multiple_choice" ? "多选题" : "单选题"}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="rounded-md border border-ink/15 px-3 py-2 text-sm font-semibold disabled:opacity-40" type="button" disabled={index === 0 || busyId === question.id} onClick={() => moveQuestion(index, -1)}>
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button className="rounded-md border border-ink/15 px-3 py-2 text-sm font-semibold disabled:opacity-40" type="button" disabled={index === questions.length - 1 || busyId === question.id} onClick={() => moveQuestion(index, 1)}>
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button className="rounded-md border border-ink/15 px-3 py-2 text-sm font-semibold" type="button" onClick={() => startEdit(question)}>
                  <Pencil className="mr-1 inline h-4 w-4" />
                  编辑
                </button>
                <button className="rounded-md border border-coral/30 px-3 py-2 text-sm font-semibold text-coral" type="button" disabled={busyId === question.id} onClick={() => deleteQuestion(question.id)}>
                  <Trash2 className="mr-1 inline h-4 w-4" />
                  删除
                </button>
              </div>
            </div>
            <p className="mt-3 leading-7">{question.prompt}</p>
            {question.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="mt-4 max-h-72 w-full rounded-md object-contain" src={question.image_url} alt="题目图片" />
            ) : null}
            <p className="mt-3 text-sm font-semibold text-moss">答案：{formatAnswer(question.correct_answer)}</p>
            <p className="mt-1 text-sm text-ink/65">解析：{question.explanation || "暂无解析"}</p>
          </article>
        );
      })}
    </div>
  );
}
