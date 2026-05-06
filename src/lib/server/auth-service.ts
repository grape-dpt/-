import { randomUUID } from "crypto";

import type { AppRepository } from "@/lib/server/repository";
import type { MagicLinkEmailDelivery } from "@/lib/server/email-delivery";
import { PreviewEmailDelivery } from "@/lib/server/email-delivery";
import { hashMagicLinkToken } from "@/lib/server/repository";

type RequestMagicLinkInput = {
  email: string;
  origin: string;
  now?: string;
};

export class AuthService {
  constructor(
    private readonly repository: AppRepository,
    private readonly emailDelivery: MagicLinkEmailDelivery = new PreviewEmailDelivery()
  ) {}

  async requestMagicLink({ email, origin, now = new Date().toISOString() }: RequestMagicLinkInput) {
    await this.repository.ensureUser(email, now);

    const token = randomUUID();
    const issuedAt = new Date(now);
    const expiresAt = new Date(issuedAt.getTime() + 30 * 60 * 1000).toISOString();

    await this.repository.saveMagicLinkSession({
      id: randomUUID(),
      email,
      tokenHash: hashMagicLinkToken(token),
      createdAt: issuedAt.toISOString(),
      expiresAt,
      consumedAt: null
    });

    const verifyUrl = `${origin}/api/auth/verify?token=${token}`;
    const delivery = await this.emailDelivery.sendMagicLink({
      email,
      subject: "AI 情报工作台登录链接",
      verifyUrl
    });

    return {
      email,
      previewUrl: delivery.previewUrl,
      deliveryMode: delivery.mode
    };
  }

  async consumeMagicLink(token: string, now = new Date().toISOString()) {
    const session = await this.repository.findMagicLinkSessionByTokenHash(
      hashMagicLinkToken(token)
    );

    if (!session) {
      return { ok: false as const, reason: "not_found" as const };
    }

    if (session.consumedAt) {
      return { ok: false as const, reason: "already_used" as const };
    }

    if (new Date(now).getTime() > new Date(session.expiresAt).getTime()) {
      return { ok: false as const, reason: "expired" as const };
    }

    await this.repository.markMagicLinkConsumed(session.id, now);

    return { ok: true as const, email: session.email };
  }
}
