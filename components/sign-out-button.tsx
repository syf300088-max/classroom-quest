"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const router = useRouter();
  const supabase = createBrowserSupabaseClient();

  async function signOut() {
    await supabase.auth.signOut();
    router.push("/auth");
    router.refresh();
  }

  return (
    <button
      className="inline-flex items-center rounded-md border border-ink/15 px-3 py-2 text-sm font-semibold text-ink/75 hover:bg-ink/5"
      type="button"
      onClick={signOut}
    >
      <LogOut className="mr-1 h-4 w-4" />
      退出
    </button>
  );
}
