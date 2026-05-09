import { AuthForm } from "@/components/auth-form";

export default function AuthPage() {
  const supabaseReady = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  return (
    <main className="mx-auto max-w-md px-4 py-10 sm:px-6">
      <div className="rounded-lg border border-ink/10 bg-white p-6 shadow-soft">
        <h1 className="text-2xl font-bold">登录或注册</h1>
        <p className="mt-2 text-sm leading-6 text-ink/65">学生使用姓名和密码注册登录。教师账号需要管理员授权后进入教师端。</p>
        {supabaseReady ? (
          <AuthForm />
        ) : (
          <div className="mt-6 rounded-md bg-gold/15 p-4 text-sm leading-6 text-ink/75">
            还没有配置 Supabase。请在 `.env.local` 填入 `NEXT_PUBLIC_SUPABASE_URL` 和
            `NEXT_PUBLIC_SUPABASE_ANON_KEY`，再重启开发服务。
          </div>
        )}
      </div>
    </main>
  );
}
