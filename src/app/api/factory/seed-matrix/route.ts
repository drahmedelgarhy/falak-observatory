import { NextRequest, NextResponse } from "next/server";
import { logAutomationRun, seedKeywordMatrix } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as { limit?: number };
    const limit = Math.max(50, Math.min(Number(body.limit) || 2500, 10000));
    const result = seedKeywordMatrix(limit);
    logAutomationRun(
      "seed_matrix",
      "matrix_engine",
      "success",
      result.inserted,
      `تمت إضافة ${result.inserted} كلمة مفتاحية جديدة إلى طابور الـ 100K (الإجمالي: ${result.totalQueue})`
    );
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Seeding failed" },
      { status: 500 }
    );
  }
}
