"use client";

import { Bookmark, Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

async function sendFeedback(eventId: string, type: "click" | "save" | "hide") {
  await fetch("/api/feedback", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ eventId, type })
  });
}

export function EventActions({ eventId }: { eventId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <div className="event-actions">
      <button
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            await sendFeedback(eventId, "save");
            router.refresh();
          })
        }
        type="button"
      >
        <Bookmark size={16} />
        收藏
      </button>
      <button
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            await sendFeedback(eventId, "hide");
            router.refresh();
          })
        }
        type="button"
      >
        <EyeOff size={16} />
        不感兴趣
      </button>
      <button
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            await sendFeedback(eventId, "click");
            router.push(`/events/${eventId}`);
          })
        }
        type="button"
      >
        <Eye size={16} />
        查看详情
      </button>
    </div>
  );
}
