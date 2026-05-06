import { afterEach, describe, expect, test, vi } from "vitest";

import { PreviewEmailDelivery, ResendEmailDelivery } from "@/lib/server/email-delivery";

describe("email delivery", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("preview delivery returns a preview url without performing network requests", async () => {
    const delivery = new PreviewEmailDelivery();

    const result = await delivery.sendMagicLink({
      email: "demo@example.com",
      subject: "登录链接",
      verifyUrl: "http://localhost:3000/api/auth/verify?token=abc"
    });

    expect(result).toEqual({
      mode: "preview",
      previewUrl: "http://localhost:3000/api/auth/verify?token=abc"
    });
  });

  test("resend delivery posts to the official resend endpoint", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ id: "email_123" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const delivery = new ResendEmailDelivery({
      apiKey: "re_test",
      from: "AI 情报台 <onboarding@example.com>"
    });

    const result = await delivery.sendMagicLink({
      email: "demo@example.com",
      subject: "登录链接",
      verifyUrl: "http://localhost:3000/api/auth/verify?token=abc"
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.resend.com/emails",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Bearer re_test",
          "User-Agent": "ai-intel-briefing-app/1.0"
        })
      })
    );
    expect(result).toEqual({
      mode: "resend",
      previewUrl: null
    });
  });
});
