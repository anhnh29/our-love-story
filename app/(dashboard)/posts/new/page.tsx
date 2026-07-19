import { PostForm } from "@/components/post-form";

export const metadata = { title: "Viết bài mới · Our Studio" };

export default function NewPostPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Viết bài mới</h1>
      <PostForm initial={{ title: "", content: "", published: false }} />
    </div>
  );
}
