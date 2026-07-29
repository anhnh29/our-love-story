import { PostForm } from "@/components/post-form";
import { DEFAULT_CATEGORY } from "@/lib/categories";
import { APP_NAME } from "@/lib/site";

export const metadata = { title: `Viết kỷ niệm mới · ${APP_NAME}` };

export default function NewPostPage() {
  return (
    <PostForm
      heading="Viết một kỷ niệm mới"
      initial={{
        title: "",
        content: "",
        coverUrl: null,
        category: DEFAULT_CATEGORY,
        tags: [],
        published: false,
      }}
    />
  );
}
