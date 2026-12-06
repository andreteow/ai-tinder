import { NextResponse } from "next/server";
import { loadCharacters, toPublic } from "@/lib/characters";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({ characters: loadCharacters().map(toPublic) });
}
