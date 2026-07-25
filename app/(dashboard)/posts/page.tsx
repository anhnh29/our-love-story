import { listPosts } from "@/lib/posts";
import { APP_NAME } from "@/lib/site";

import { Feed } from "./feed";

export const metadata = { title: `Feed · ${APP_NAME}` };

export default async function PostsPage() {
  const posts = await listPosts();

  return (
    <div className="pb-16">
      <Feed posts={posts} />
    </div>
  );
}
