export const metadata = { title: "Mất kết nối · Our Story" };

// Served by the service worker (see app/sw.ts fallbacks) when a navigation
// request fails offline. Must not require auth — proxy.ts's matcher
// intentionally excludes /offline.
export default function OfflinePage() {
  return (
    <div
      className="flex min-h-dvh items-center justify-center p-6 text-center"
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      <div>
        <p className="text-lg font-medium">Không có kết nối mạng</p>
        <p className="mt-2 text-sm opacity-60">
          Kiểm tra lại kết nối và thử lại.
        </p>
      </div>
    </div>
  );
}
