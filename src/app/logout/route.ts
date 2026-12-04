import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { clearDemoAuth } from "@/lib/demo-state";

export async function POST() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    clearDemoAuth();
    return NextResponse.json({ success: true, demo: true, message: "Demo session cleared." });
  }

  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    clearDemoAuth();
    return NextResponse.json({ success: true, demo: true, message: "Demo session cleared." });
  }

  const { error } = await supabase.auth.signOut();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, demo: false, message: "Signed out." });
}
