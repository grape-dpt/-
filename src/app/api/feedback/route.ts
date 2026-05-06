import { NextResponse } from "next/server";

import { addFeedback } from "@/lib/store";

export async function POST(request: Request) {
  const { eventId, type } = (await request.json()) as {
    eventId?: string;
    type?: "click" | "save" | "hide";
  };

  if (!eventId || !type) {
    return NextResponse.json({ error: "missing payload" }, { status: 400 });
  }

  await addFeedback(eventId, type);

  return NextResponse.json({ ok: true });
}
