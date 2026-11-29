import { NextRequest, NextResponse } from "next/server";
import { AIProviderMode, runContentFactoryBatch } from "@/lib/content-factory";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      count?: number;
      category?: "all" | "dreams" | "coffee" | "zodiac" | "trends";
      provider?: AIProviderMode;
    };

    const result = await runContentFactoryBatch({
      count: body.count || 10,
      category: body.category || "all",
      provider: body.provider || "auto",
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Batch factory failed" },
      { status: 500 }
    );
  }
}
