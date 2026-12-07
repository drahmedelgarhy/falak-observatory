import { NextRequest, NextResponse } from "next/server";
import {
  AIProviderMode,
  run10PmNextDayPublisher,
  runDailyHoroscopesAutomation,
} from "@/lib/content-factory";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      dateIso?: string;
      provider?: AIProviderMode;
      nextDay10pm?: boolean;
    };

    if (body.nextDay10pm) {
      const result = await run10PmNextDayPublisher(body.dateIso);
      return NextResponse.json({ ok: true, mode: "10pm_next_day", ...result });
    }

    const dateIso = body.dateIso || new Date().toISOString().slice(0, 10);
    const result = await runDailyHoroscopesAutomation(dateIso, body.provider || "editorial_engine");
    return NextResponse.json({ ok: true, mode: "daily_refresh", ...result });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Automation failed" },
      { status: 500 }
    );
  }
}
