import { useLocalSearchParams } from "expo-router";
import { PostDetail } from "@/components/blog/PostDetail";

export default function BlogPostScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <PostDetail key={slug} type="blog" slug={slug} />;
}
