export interface MagicLinkDeliveryPayload {
  email: string;
  subject: string;
  verifyUrl: string;
}

export interface MagicLinkDeliveryResult {
  mode: "preview" | "resend";
  previewUrl: string | null;
}

export interface MagicLinkEmailDelivery {
  sendMagicLink(payload: MagicLinkDeliveryPayload): Promise<MagicLinkDeliveryResult>;
}

export class PreviewEmailDelivery implements MagicLinkEmailDelivery {
  async sendMagicLink(payload: MagicLinkDeliveryPayload) {
    return {
      mode: "preview",
      previewUrl: payload.verifyUrl
    } satisfies MagicLinkDeliveryResult;
  }
}

type ResendEmailDeliveryOptions = {
  apiKey: string;
  from: string;
};

function renderMagicLinkHtml(verifyUrl: string) {
  return `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#111827">
      <h2 style="margin:0 0 12px">登录 AI 情报工作台</h2>
      <p style="margin:0 0 12px">点击下方链接即可完成登录，该链接 30 分钟内有效。</p>
      <p style="margin:0 0 16px"><a href="${verifyUrl}">${verifyUrl}</a></p>
      <p style="margin:0;color:#6b7280;font-size:12px">如果这不是你的操作，可以直接忽略这封邮件。</p>
    </div>
  `.trim();
}

export class ResendEmailDelivery implements MagicLinkEmailDelivery {
  constructor(private readonly options: ResendEmailDeliveryOptions) {}

  async sendMagicLink(payload: MagicLinkDeliveryPayload) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.options.apiKey}`,
        "Content-Type": "application/json",
        "User-Agent": "ai-intel-briefing-app/1.0"
      },
      body: JSON.stringify({
        from: this.options.from,
        to: [payload.email],
        subject: payload.subject,
        html: renderMagicLinkHtml(payload.verifyUrl),
        text: `登录链接：${payload.verifyUrl}`
      })
    });

    if (!response.ok) {
      throw new Error(`Resend delivery failed: ${response.status}`);
    }

    return {
      mode: "resend",
      previewUrl: null
    } satisfies MagicLinkDeliveryResult;
  }
}

export function createMagicLinkEmailDelivery() {
  const mode = process.env.AUTH_DELIVERY_MODE ?? "preview";

  if (mode === "resend") {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM;

    if (!apiKey || !from) {
      throw new Error("AUTH_DELIVERY_MODE=resend requires RESEND_API_KEY and EMAIL_FROM");
    }

    return new ResendEmailDelivery({ apiKey, from });
  }

  return new PreviewEmailDelivery();
}
