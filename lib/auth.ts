import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { UserRole } from "@/lib/database.types";

export async function getCurrentUserProfile() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    redirect("/auth");
  }

  const supabase = createServerSupabaseClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();

  if (!profile) {
    redirect("/auth");
  }

  return { supabase, user, profile };
}

export async function requireRole(role: UserRole) {
  const context = await getCurrentUserProfile();
  if (context.profile.role !== role) {
    redirect(role === "teacher" ? "/student" : "/teacher");
  }
  return context;
}
