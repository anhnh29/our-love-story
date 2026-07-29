# Our Story

Next.js fullstack base: session auth với 2 tài khoản cứng, soạn thảo rich text
(ảnh/video), upload thẳng lên Cloudflare R2 qua presigned URL.

**Stack:** Next.js 16 (App Router) · React 19 · Prisma 7 + Postgres · iron-session ·
TipTap 3 · Cloudflare R2 · Tailwind v4

---

## Bắt đầu

```bash
pnpm install
cp .env.example .env.local     # rồi điền giá trị, xem bên dưới
pnpm db:migrate                # tạo bảng
pnpm dev                       # http://localhost:3000
```

### 1. SESSION_SECRET

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2. Tài khoản

```bash
pnpm hash-password "mat-khau-cua-ban"
```

> **Quan trọng — dấu `$` phải được escape.**
> Next.js chạy `dotenv-expand` trên file `.env`, nên hash bcrypt dạng
> `$2b$12$abc…` sẽ bị hiểu là biến môi trường và mất đoạn `$2b`/`$12`.
> Triệu chứng: **luôn báo "Sai tài khoản hoặc mật khẩu"** dù nhập đúng.
>
> ```env
> # SAI  — Next.js đọc thành ".eNb31Em1G4P0…"
> AUTH_USER_1_PASSWORD_HASH=$2b$12$tBviIfwaiWaO2d0q9uMO.eNb31Em1G4P0…
> # ĐÚNG
> AUTH_USER_1_PASSWORD_HASH=\$2b\$12\$tBviIfwaiWaO2d0q9uMO.eNb31Em1G4P0…
> ```
>
> Script `pnpm hash-password` đã in sẵn dòng escape đúng để copy. App cũng tự
> kiểm tra và báo lỗi rõ ràng trong log server nếu hash sai định dạng.

### 3. Database

Dùng Neon (hoặc bất kỳ Postgres nào) — điền connection string **pooled** vào
`DATABASE_URL`.

Hoặc chạy Postgres local bằng Docker:

```bash
docker run -d --name ourstudio-pg \
  -e POSTGRES_PASSWORD=devpass -e POSTGRES_DB=ourstudio \
  -p 55432:5432 postgres:16-alpine
# DATABASE_URL=postgresql://postgres:devpass@localhost:55432/ourstudio
```

### 4. Cloudflare R2

1. Tạo bucket, bật public access (hoặc gắn custom domain) → `R2_PUBLIC_BASE_URL`.
2. R2 → Manage API Tokens → tạo Access Key/Secret.
3. Cấu hình CORS cho bucket:

```json
[
  {
    "AllowedOrigins": ["http://localhost:3000", "https://your-domain.com"],
    "AllowedMethods": ["PUT", "GET"],
    "AllowedHeaders": ["*"],
    "MaxAgeSeconds": 3000
  }
]
```

---

## Scripts

| Lệnh | Việc |
|---|---|
| `pnpm dev` | Dev server |
| `pnpm build` | `prisma generate` + production build |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` | ESLint |
| `pnpm db:migrate` | Tạo + áp migration (dev) |
| `pnpm db:deploy` | Áp migration (production) |
| `pnpm db:studio` | Prisma Studio |
| `pnpm hash-password "…"` | Sinh hash bcrypt cho tài khoản |

---

## Kiến trúc

```
app/
  (auth)/login/          trang đăng nhập
  (dashboard)/           layout tự check session + trang posts
  api/auth/{login,logout}
  api/posts/[id]         CRUD
  api/upload/presign     cấp presigned URL cho R2
lib/
  session.ts   iron-session config
  auth.ts      verify credentials + requireUser() — chốt chặn phân quyền
  posts.ts     data access layer, mọi hàm đều gọi requireUser()
  db.ts        Prisma client (khởi tạo lazy)
  s3.ts        S3 client trỏ về R2
  sanitize.ts  lọc HTML từ editor
proxy.ts       chặn route ở tầng ngoài (tên mới của middleware ở Next 16)
```

### Phân quyền 2 lớp

`proxy.ts` chỉ đọc cookie để redirect sớm (**optimistic**), đúng theo khuyến nghị
của Next.js — nó chạy trên mọi request kể cả prefetch nên không được truy vấn DB.
Chốt chặn thật nằm ở `requireUser()` trong `lib/auth.ts`, được gọi trong mọi hàm
của data layer. Thêm route mới mà quên khai báo trong `matcher` cũng không làm
lộ dữ liệu.

### Upload không đi qua server

Client gọi `/api/upload/presign` → server verify session, validate loại/kích
thước file, trả presigned URL (hết hạn 5 phút) → client `PUT` thẳng lên R2.
File không đi qua serverless function nên không dính giới hạn payload/timeout
của Vercel, kể cả video ~100MB.

### Sanitize nội dung

HTML từ TipTap được lọc bằng `sanitize-html` **ở server trước khi lưu DB**
(`lib/sanitize.ts`), vì nội dung này được render lại bằng `dangerouslySetInnerHTML`.

### PWA (installable, offline fallback)

Triển khai theo `.claude/plans/plan-pwa.md`, nhưng dùng **Serwist**
(`@serwist/turbopack`) thay vì `next-pwa`/`@ducanh2912/next-pwa` như plan gốc đề
xuất — lý do: Next.js 16 chạy **Turbopack mặc định** cho cả `dev` lẫn `build`,
còn next-pwa chỉ hoạt động qua webpack plugin nên không tương thích. Serwist có
nhánh Turbopack-native: service worker được build theo yêu cầu qua một route
handler thay vì ghi `public/sw.js` lúc build.

```
next.config.ts                    withSerwist(nextConfig)
app/serwist/[path]/route.ts       build & serve service worker on demand
app/sw.ts                         nội dung service worker + runtimeCaching
app/manifest.ts                   Web App Manifest (typed, tự inject <link>)
app/apple-icon.tsx                icon 180×180 cho iOS (quy ước file Next.js)
app/icons/icon-{192,512,maskable-512}/route.tsx   icon cho manifest, generate bằng next/og
app/offline/page.tsx              fallback khi mất mạng
components/pwa-icon.tsx           JSX icon dùng chung, không cần asset nhị phân
```

**Quy tắc cache** (`app/sw.ts`), đúng yêu cầu không đổi của plan gốc — auth/posts/upload
luôn `NetworkOnly`:

- `/api/(auth|posts|upload)` → `NetworkOnly` — không bao giờ cache. Đây là rule
  bắt buộc, ghi đè lên rule `/api/*` mặc định (nới lỏng hơn) của `defaultCache`.
- `/posts` → `NetworkFirst` (timeout 5s) — đọc lại nhanh khi mạng chậm/mất.
- Còn lại: `defaultCache` của Serwist (font, ảnh tĩnh, RSC payload, HTML...).
- Trong `next dev`: toàn bộ ép về `NetworkOnly` để tránh cache gây rối lúc code.

> **Bẫy đã gặp khi build rule này:** matcher dạng `RegExp` trong Serwist được
> test bằng `regExp.exec(url.href)` — tức là **toàn bộ URL** (`http://host/api/posts`),
> không phải riêng `pathname`. Một regex neo `^` như `/^\/api\//` sẽ **không bao giờ
> khớp** và rule âm thầm rơi xuống rule mặc định phía sau — từng khiến `/api/posts`
> bị cache dù code "trông đúng". Vì vậy các matcher trong `app/sw.ts` dùng hàm nhận
> `{ url, sameOrigin }` và tự so `pathname`, giống cách `defaultCache` của Serwist
> tự viết, thay vì regex.

**Test offline/precache phải chạy bằng `pnpm build && pnpm start`, không phải
`pnpm dev`** — kể cả với Turbopack, `next dev` không có thư mục build tĩnh để
Serwist quét, nên precache manifest luôn rỗng và fallback `/offline` sẽ không
kích hoạt trong dev.

Icon là placeholder tạo bằng `next/og` (`components/pwa-icon.tsx`), không phải
ảnh thật — thay bằng artwork thật của studio khi có.

---

## Khác biệt so với Next.js 14 (bản plan gốc)

Dự án chạy **Next.js 16**, có vài breaking change so với tài liệu cũ:

| Next.js 14 | Next.js 16 |
|---|---|
| `middleware.ts`, `export function middleware()` | **`proxy.ts`**, `export function proxy()` |
| Middleware chạy Edge Runtime | Proxy **chỉ chạy Node.js runtime** (không cấu hình được) |
| `cookies()` đồng bộ | `cookies()` **async**, bắt buộc `await` |
| `params` đồng bộ | `params` là **Promise**, bắt buộc `await` |

Prisma 7 cũng bỏ Rust engine → bắt buộc dùng driver adapter
(`@prisma/adapter-pg`), và cấu hình datasource nằm ở `prisma.config.ts`.

---

## Deploy lên Vercel

1. Push code lên GitHub (repo private).
2. Import repo vào Vercel.
3. Khai báo toàn bộ biến trong `.env.example` ở Project Settings → Environment
   Variables. **Khi dán hash vào Vercel UI thì KHÔNG escape `$`** — vấn đề
   `dotenv-expand` chỉ xảy ra với file `.env`, không áp dụng cho biến môi
   trường thật.
4. Chạy `pnpm db:deploy` để áp migration lên DB production.
5. Thêm domain production vào CORS của bucket R2.
