import { Suspense } from "react";

import { APP_NAME, COUPLE_INITIALS } from "@/lib/site";

import { LoginForm } from "./login-form";

export const metadata = { title: `Đăng nhập · ${APP_NAME}` };

export default function LoginPage() {
  return (
    <main
      className="relative flex min-h-dvh flex-1 items-center justify-center overflow-hidden px-4 pb-10"
      style={{
        paddingTop: "calc(env(safe-area-inset-top) + 40px)",
        background:
          "linear-gradient(160deg,#FFE3E1 0%,#FFF5E4 55%,#FFD1D1 100%)",
      }}
    >
      {/* Floating decorative blobs */}
      <div className="blob left-[8%] top-[8%] h-45 w-45 bg-pink opacity-70 animate-float" />
      <div className="blob bottom-[10%] right-[10%] h-55 w-55 bg-coral opacity-35 animate-float-slow" />
      <div className="blob left-[16%] top-[55%] h-20 w-20 bg-cream opacity-80 animate-float" />

      <div className="relative z-10 w-full max-w-sm rounded-[28px] border border-white/80 bg-white/85 p-8 shadow-glow-lg backdrop-blur-xl animate-pop-in sm:p-12">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-linear-to-br from-coral to-pink shadow-[0_8px_20px_rgba(255,148,148,0.4)]">
          <span className="font-display text-xl font-bold text-white">
            {COUPLE_INITIALS}
          </span>
        </div>
        <h1 className="text-center font-script text-4xl font-bold text-ink-heading sm:text-5xl">
          {APP_NAME}
        </h1>
        <p className="mb-8 mt-1 text-center text-sm font-semibold text-ink-faint">
          nơi lưu giữ mọi chuyện của tụi mình 🩷
        </p>

        <Suspense>
          <LoginForm />
        </Suspense>

        <p className="mt-5 text-center text-xs text-ink-faint/80">
          chỉ mình mình và cậu biết mật khẩu này thôi nha
        </p>
      </div>
    </main>
  );
}
