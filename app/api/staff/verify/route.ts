import { NextRequest, NextResponse } from "next/server";

const STAFF_CODE = process.env.STAFF_CODE || "123456";

export async function POST(req: NextRequest) {
  try {
    const { code } = (await req.json()) as { code?: string };
    const normalized = String(code ?? "").replace(/\D/g, "").slice(0, 6);
    const valid = normalized.length === 6 && normalized === STAFF_CODE;
    return NextResponse.json({ ok: valid });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
