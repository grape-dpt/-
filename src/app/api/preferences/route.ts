import { NextResponse } from "next/server";

import {
  addTrackedEntity,
  addTrackedKeyword,
  removeTrackedEntity,
  removeTrackedKeyword,
  setSourceEnabled
} from "@/lib/store";
import type { SourcePlatform } from "@/lib/types";

export async function POST(request: Request) {
  const payload = (await request.json()) as
    | { action: "add-entity"; label: string }
    | { action: "remove-entity"; id: string }
    | { action: "add-keyword"; keyword: string }
    | { action: "remove-keyword"; id: string }
    | { action: "toggle-source"; platform: SourcePlatform; enabled: boolean };

  switch (payload.action) {
    case "add-entity":
      await addTrackedEntity(payload.label);
      break;
    case "remove-entity":
      await removeTrackedEntity(payload.id);
      break;
    case "add-keyword":
      await addTrackedKeyword(payload.keyword);
      break;
    case "remove-keyword":
      await removeTrackedKeyword(payload.id);
      break;
    case "toggle-source":
      await setSourceEnabled(payload.platform, payload.enabled);
      break;
    default:
      return NextResponse.json({ error: "unknown action" }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
