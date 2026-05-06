"use client";

import { useState } from "react";

export function LoginCard() {
  const [email, setEmail] = useState("demo@aiintel.local");
  const [message, setMessage] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  return (
    <div className="login-card">
      <h1>邮箱魔法链接登录</h1>
      <p>
        第一版先用邮箱魔法链接完成登录。当前默认是预览投递模式，会直接返回一条可点击的登录链接；配置邮件服务后就可以切到正式发送。
      </p>
      <form
        className="login-form"
        onSubmit={async (event) => {
          event.preventDefault();
          const response = await fetch("/api/auth/request-link", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email })
          });
          const data = (await response.json()) as { message: string; previewUrl: string };
          setMessage(data.message);
          setPreviewUrl(data.previewUrl);
        }}
      >
        <input
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          type="email"
          value={email}
        />
        <button type="submit">发送魔法链接</button>
      </form>
      {message ? <p className="login-hint">{message}</p> : null}
      {previewUrl ? (
        <a className="login-preview" href={previewUrl}>
          直接点击完成登录
        </a>
      ) : null}
    </div>
  );
}
