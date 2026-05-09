"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { QuestionType } from "@/lib/database.types";
import { FIXED_OPTIONS } from "@/lib/question-options";

export function QuestionForm({ levelId }: { levelId: string }) {
  const router = useRouter();
  const supabase = createBrowserSupabaseClient();
  const [type, setType] = useState<QuestionType>("single_choice");
  const [prompt, setPrompt] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [explanation, setExplanation] = useState("");
  const [sortOrder, setSortOrder] = useState(1);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    if (!correctAnswer) {
      setSaving(false);
      setMessage("请选择正确答案。");
      return;
    }

    const form = new FormData(event.currentTarget);
    const imageFile = form.get("imageFile");
    let uploadedImageUrl = imageUrl || null;

    if (imageFile instanceof File && imageFile.size > 0) {
      const safeName = imageFile.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const path = `${levelId}/${Date.now()}-${safeName}`;
      const { error: uploadError } = await supabase.storage.from("question-images").upload(path, imageFile);
      if (uploadError) {
        setSaving(false);
        setMessage(uploadError.message);
        return;
      }
      const { data } = supabase.storage.from("question-images").getPublicUrl(path);
      uploadedImageUrl = data.publicUrl;
    }

    const { error } = await supabase.from("questions").insert({
      level_id: levelId,
      type,
      prompt,
      image_url: uploadedImageUrl,
      options: FIXED_OPTIONS,
      correct_answer: correctAnswer,
      explanation,
      sort_order: sortOrder
    });

    setSaving(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    setPrompt("");
    setImageUrl("");
    setCorrectAnswer("");
    setExplanation("");
    setSortOrder((current) => current + 1);
    router.refresh();
  }

  return (
    <form className="grid gap-4" onSubmit={submit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-medium">
          题型
          <select
            className="focus-ring rounded-md border border-ink/15 px-3 py-2"
            value={type}
            onChange={(event) => {
              setType(event.target.value as QuestionType);
              setCorrectAnswer("");
            }}
          >
            <option value="single_choice">单选题</option>
            <option value="multiple_choice">多选题</option>
          </select>
        </label>
        <label className="grid gap-2 text-sm font-medium">
          排序
          <input className="focus-ring rounded-md border border-ink/15 px-3 py-2" type="number" min={1} value={sortOrder} onChange={(event) => setSortOrder(Number(event.target.value))} />
        </label>
      </div>

      <label className="grid gap-2 text-sm font-medium">
        题干
        <textarea
          className="focus-ring min-h-24 rounded-md border border-ink/15 px-3 py-2"
          placeholder="可简短描述题目，主要内容可以放在图片里"
          required
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
        />
      </label>

      <label className="grid gap-2 text-sm font-medium">
        上传题目图片
        <input className="focus-ring rounded-md border border-ink/15 px-3 py-2" name="imageFile" type="file" accept="image/*" />
      </label>

      <label className="grid gap-2 text-sm font-medium">
        图片链接
        <input
          className="focus-ring rounded-md border border-ink/15 px-3 py-2"
          placeholder="也可以粘贴图片链接"
          type="url"
          value={imageUrl}
          onChange={(event) => setImageUrl(event.target.value)}
        />
      </label>

      <fieldset className="grid gap-2 text-sm font-medium">
        <legend>正确答案</legend>
        <div className="grid grid-cols-4 gap-2">
          {FIXED_OPTIONS.map((option) => {
            const selected = correctAnswer.split(",").includes(option);
            return (
              <label key={option} className={`cursor-pointer rounded-md border px-3 py-3 text-center ${selected ? "border-coral bg-coral/10" : "border-ink/15"}`}>
                <input
                  className="sr-only"
                  type={type === "multiple_choice" ? "checkbox" : "radio"}
                  name="correctAnswer"
                  checked={selected}
                  value={option}
                  onChange={() => {
                    if (type === "multiple_choice") {
                      setCorrectAnswer((current) => {
                        const items = current.split(",").filter(Boolean);
                        return items.includes(option) ? items.filter((item) => item !== option).join(",") : [...items, option].join(",");
                      });
                    } else {
                      setCorrectAnswer(option);
                    }
                  }}
                />
                {option}
              </label>
            );
          })}
        </div>
      </fieldset>

      <label className="grid gap-2 text-sm font-medium">
        解析
        <textarea className="focus-ring min-h-24 rounded-md border border-ink/15 px-3 py-2" value={explanation} onChange={(event) => setExplanation(event.target.value)} />
      </label>

      {message ? <p className="rounded-md bg-gold/15 px-3 py-2 text-sm text-ink/75">{message}</p> : null}

      <button className="focus-ring rounded-md bg-coral px-4 py-3 font-semibold text-white disabled:opacity-60" disabled={saving}>
        {saving ? "保存中..." : "添加题目"}
      </button>
    </form>
  );
}
