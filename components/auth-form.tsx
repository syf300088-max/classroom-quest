"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

function nameToInternalEmail(name: string) {
  const normalized = name.trim().toLowerCase();
  const encoded = Array.from(normalized)
    .map((char) => char.charCodeAt(0).toString(16).padStart(4, "0"))
    .join("");
  return `user_${encoded}@classroom-quest.app`;
}

export function AuthForm() {
  const router = useRouter();
  const supabase = createBrowserSupabaseClient();
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const email = nameToInternalEmail(name);

    if (mode === "sign-in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (error) {
        setMessage(error.message);
        return;
      }
      router.push("/student");
      router.refresh();
      return;
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name.trim(),
          role: "student"
        }
      }
    });
    if (error) {
      setLoading(false);
      setMessage(error.message);
      return;
    }

    setLoading(false);
    setMessage("注册成功。现在可以切换到登录。");
  }

  return (
    <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
      <div className="grid grid-cols-2 rounded-md bg-ink/5 p-1">
        <button
          className={`rounded px-3 py-2 text-sm font-semibold ${mode === "sign-in" ? "bg-white shadow-sm" : "text-ink/60"}`}
          type="button"
          onClick={() => setMode("sign-in")}
        >
          登录
        </button>
        <button
          className={`rounded px-3 py-2 text-sm font-semibold ${mode === "sign-up" ? "bg-white shadow-sm" : "text-ink/60"}`}
          type="button"
          onClick={() => setMode("sign-up")}
        >
          注册
        </button>
      </div>

      <label className="grid gap-2 text-sm font-medium">
        姓名
        <input className="focus-ring rounded-md border border-ink/15 px-3 py-2" required value={name} onChange={(e) => setName(e.target.value)} />
      </label>

      <label className="grid gap-2 text-sm font-medium">
        密码
        <input className="focus-ring rounded-md border border-ink/15 px-3 py-2" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>

      {message ? <p className="rounded-md bg-gold/15 px-3 py-2 text-sm text-ink/75">{message}</p> : null}

      <button className="focus-ring rounded-md bg-coral px-4 py-3 font-semibold text-white disabled:opacity-60" disabled={loading}>
        {loading ? "处理中..." : mode === "sign-in" ? "登录" : "注册"}
      </button>
    </form>
  );
}
