import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Send to profile onboarding (or home if profile already exists)
      return NextResponse.redirect(`${origin}/onboarding/profile`);
    }
  }

  // Something went wrong — redirect back to login
  return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}
