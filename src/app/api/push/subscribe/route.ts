import { NextRequest, NextResponse } from "next/server";
import { registerPushSubscription } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      platform?: "web" | "android" | "ios" | "huawei_hms";
      token?: string;
      signSlug?: string;
      notifyHour?: number;
    };

    if (!body.token || !body.signSlug) {
      return NextResponse.json({ error: "Missing token or signSlug" }, { status: 400 });
    }

    registerPushSubscription(
      body.platform || "web",
      body.token,
      body.signSlug,
      Number(body.notifyHour) || 8
    );

    return NextResponse.json({
      ok: true,
      platform: body.platform || "web",
      signSlug: body.signSlug,
    });
  } catch {
    return NextResponse.json({ error: "Push subscription failed" }, { status: 500 });
  }
}
