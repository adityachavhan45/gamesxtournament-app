import { useLocalSearchParams } from "expo-router";
import { PostDetail } from "@/components/blog/PostDetail";

export default function NewsPostScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <PostDetail key={slug} type="news" slug={slug} />;
}
