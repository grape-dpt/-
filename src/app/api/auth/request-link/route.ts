import { NextResponse } from "next/server";

import { createLoginPreview } from "@/lib/store";

export async function POST(request: Request) {
  const { email } = (await request.json()) as { email?: string };

  if (!email) {
    return NextResponse.json({ error: "email required" }, { status: 400 });
  }

  const origin = new URL(request.url).origin;
  const preview = await createLoginPreview(email, origin);

  return NextResponse.json({
    message:
      preview.deliveryMode === "resend"
        ? `已向 ${preview.email} 发送登录邮件，请查收邮箱。`
        : `已为 ${preview.email} 生成预览登录链接，当前处于预览投递模式。`,
    previewUrl: preview.previewUrl
  });
}
