"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    const form = new FormData(event.currentTarget);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: form.get("username"),
          password: form.get("password"),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Đăng nhập thất bại");
        return;
      }

      router.replace(safeNext(searchParams.get("next")));
      router.refresh();
    } catch {
      setError("Không kết nối được máy chủ");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col">
      <label htmlFor="username" className="field-label">
        Tài khoản
      </label>
      <input
        id="username"
        name="username"
        autoComplete="username"
        required
        placeholder="you@ourlove.com"
        className="field mb-4"
      />

      <label htmlFor="password" className="field-label">
        Mật khẩu
      </label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        placeholder="••••••••"
        className="field mb-7"
      />

      {error && (
        <p role="alert" className="mb-4 text-sm font-semibold text-accent">
          {error}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/70 border-t-transparent" />
            Đang vào nhà…
          </>
        ) : (
          "Vào nhà thôi 🏡"
        )}
      </button>
    </form>
  );
}

/**
 * `next` comes from the URL, so it is attacker-controlled. Only allow
 * same-origin absolute paths — `//evil.com` would otherwise be an open redirect.
 */
function safeNext(next: string | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "/home";
  return next;
}
