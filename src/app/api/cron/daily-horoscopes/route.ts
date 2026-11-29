import { NextRequest, NextResponse } from "next/server";
import { AIProviderMode, runDailyHoroscopesAutomation } from "@/lib/content-factory";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      dateIso?: string;
      provider?: AIProviderMode;
    };

    const dateIso = body.dateIso || new Date().toISOString().slice(0, 10);
    const result = await runDailyHoroscopesAutomation(dateIso, body.provider || "auto");
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Automation failed" },
      { status: 500 }
    );
  }
}
