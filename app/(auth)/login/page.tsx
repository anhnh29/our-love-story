import { Suspense } from "react";

import { LoginForm } from "./login-form";

export const metadata = { title: "Đăng nhập · Our Studio" };

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <h1 className="mb-1 text-2xl font-semibold">Đăng nhập</h1>
        <p className="mb-6 text-sm opacity-60">
          Dành cho quản trị viên Our Studio.
        </p>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
