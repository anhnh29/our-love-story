#!/usr/bin/env node
// Usage: pnpm hash-password "your-password"
// Prints a ready-to-paste .env.local line.

import bcrypt from "bcryptjs";

const password = process.argv[2];

if (!password) {
  console.error('Usage: pnpm hash-password "your-password"');
  process.exit(1);
}

if (password.length < 8) {
  console.error("Mật khẩu nên dài tối thiểu 8 ký tự.");
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);

// Next.js runs dotenv-expand over .env files, which treats `$2b`, `$12`, etc.
// in a bcrypt hash as variable references and silently substitutes them away.
// Escaping each `$` is what makes the value survive intact.
const escaped = hash.replaceAll("$", "\\$");

console.log("\nHash:", hash);
console.log("\nDán dòng dưới đây vào .env.local (dấu $ đã được escape sẵn):\n");
console.log(`AUTH_USER_1_PASSWORD_HASH=${escaped}`);
console.log(
  "\nLƯU Ý: phải giữ nguyên dấu \\ trước mỗi $, nếu không Next.js sẽ" +
    " đọc sai hash và bạn luôn bị báo 'Sai tài khoản hoặc mật khẩu'.\n",
);
