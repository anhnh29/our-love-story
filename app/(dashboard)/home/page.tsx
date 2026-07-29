import { anniversaryDisplay, anniversaryStart, APP_NAME } from "@/lib/site";

import { AnniversaryCounter } from "./anniversary-counter";

export const metadata = { title: `Home · ${APP_NAME}` };

export default function HomePage() {
  const start = anniversaryStart();

  return (
    <section
      className="relative flex min-h-[calc(100dvh-78px)] flex-col items-center justify-center overflow-hidden px-4 pb-10 text-center sm:min-h-[calc(100dvh-100px)]"
      style={{
        background: "linear-gradient(180deg,#FFE3E1 0%,#FFF5E4 100%)",
      }}
    >
      {/* Floating decorative blobs */}
      <div className="blob right-[12%] top-[12%] h-50 w-50 bg-pink opacity-60 animate-float-slow" />
      <div className="blob bottom-[14%] left-[10%] h-35 w-35 bg-coral opacity-30 animate-float" />

      <p className="relative z-10 mb-3 font-display text-[13px] font-bold uppercase tracking-[3px] text-ink-faint">
        đếm ngày bên em
      </p>

      <AnniversaryCounter start={start} />

      <p className="relative z-10 mt-7 font-script text-2xl text-ink-heading sm:text-3xl">
        và vẫn còn yêu nhau mỗi giây mỗi phút 🩷
      </p>
      <p className="relative z-10 mt-2 text-[13px] font-semibold text-ink-faint">
        bắt đầu từ {anniversaryDisplay()}
      </p>
    </section>
  );
}
