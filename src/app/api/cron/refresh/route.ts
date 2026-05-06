import { NextResponse } from "next/server";

import { getContentSchedulerService } from "@/lib/server/app-services";

function isAuthorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return true;
  }

  const authHeader = request.headers.get("authorization");
  return authHeader === `Bearer ${secret}`;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const snapshot = await getContentSchedulerService().refresh();

  return NextResponse.json({
    ok: true,
    snapshotDate: snapshot.snapshotDate,
    generatedAt: snapshot.generatedAt,
    sourceItems: snapshot.sourceItems.length
  });
}
