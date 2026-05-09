"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { UserCircle } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { SignOutButton } from "@/components/sign-out-button";

type Profile = {
  full_name: string;
  role: "student" | "teacher";
};

export function AccountStatus() {
  const supabase = useMemo(() => createBrowserSupabaseClient(), []);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        setLoaded(true);
        return;
      }

      const {
        data: { session }
      } = await supabase.auth.getSession();

      if (!session?.user) {
        if (active) setLoaded(true);
        return;
      }

      const { data } = await supabase.from("profiles").select("full_name, role").eq("id", session.user.id).single();
      if (active) {
        setProfile(data as Profile | null);
        setLoaded(true);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [supabase]);

  if (!loaded || !profile) {
    return (
      <Link className="rounded-md border border-ink/15 px-3 py-2 text-sm font-semibold text-ink/75 hover:bg-ink/5" href="/auth">
        登录
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div className="hidden items-center rounded-md bg-ink/5 px-3 py-2 text-sm text-ink/75 sm:flex">
        <UserCircle className="mr-1 h-4 w-4 text-moss" />
        <span className="max-w-28 truncate">{profile.full_name}</span>
        <span className="ml-2 rounded bg-white px-2 py-0.5 text-xs text-ink/60">{profile.role === "teacher" ? "教师" : "学生"}</span>
      </div>
      <SignOutButton />
    </div>
  );
}
