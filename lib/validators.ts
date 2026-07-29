import { z } from "zod";

import { CATEGORIES, DEFAULT_CATEGORY } from "@/lib/categories";

export const loginSchema = z.object({
  username: z.string().min(1, "Vui lòng nhập tài khoản").max(100),
  password: z.string().min(1, "Vui lòng nhập mật khẩu").max(200),
});

export const postInputSchema = z.object({
  title: z.string().trim().min(1, "Tiêu đề không được để trống").max(200),
  content: z.string().max(1_000_000),
  coverUrl: z.url().max(2000).nullish(),
  category: z.enum(CATEGORIES).default(DEFAULT_CATEGORY),
  tags: z
    .array(z.string().trim().min(1).max(50))
    .max(20, "Tối đa 20 tag")
    .default([]),
  published: z.boolean().default(false),
});

// `.partial()` alone is not enough: `published` carries `.default(false)`, so an
// absent key would be filled in as `false` and a title-only edit would silently
// unpublish the post. Override it with a plain optional boolean.
export const postUpdateSchema = postInputSchema.partial().extend({
  published: z.boolean().optional(),
});

export const ALLOWED_UPLOAD_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
] as const;

export const MAX_UPLOAD_BYTES = 200 * 1024 * 1024; // 200MB

export const presignSchema = z.object({
  filename: z.string().min(1).max(255),
  fileType: z.enum(ALLOWED_UPLOAD_TYPES, {
    message: "Định dạng file không được hỗ trợ",
  }),
  fileSize: z
    .number()
    .int()
    .positive()
    .max(MAX_UPLOAD_BYTES, "File vượt quá kích thước cho phép (200MB)"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type PostInput = z.infer<typeof postInputSchema>;
export type PresignInput = z.infer<typeof presignSchema>;
