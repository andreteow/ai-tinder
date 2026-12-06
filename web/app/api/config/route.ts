import { NextResponse } from "next/server";
import { hasGemini, hasSupabase } from "@/lib/config";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({ demoMode: !hasGemini(), storage: hasSupabase() ? "supabase" : "memory" });
}
