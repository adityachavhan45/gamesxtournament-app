import { useState } from "react";
import { Pressable, View } from "react-native";
import { router, Stack, type Href } from "expo-router";
import { postsApi } from "@/lib/api";
import { SITE_URL } from "@/lib/config";
import { formatDateIST } from "@/lib/format";
import { postsIndex, webPath } from "@/lib/paths";
import type { Post, PostType } from "@/lib/types";
import { useApi } from "@/hooks/useApi";
import { cacheKeys } from "@/lib/api/cacheKeys";
import { colors, radius } from "@/theme";
import { Screen } from "@/components/layout/Screen";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { RichText } from "@/components/ui/RichText";
import { Skeleton } from "@/components/ui/Skeleton";
import { Txt } from "@/components/ui/Txt";
import { CoverArt, PostCard, PostCardSkeleton } from "./PostCard";
import { ShareButtons } from "./ShareButtons";

const LABEL: Record<PostType, string> = { blog: "Blog", news: "News" };

function PostDetailSkeleton() {
  return (
    <View accessibilityLabel="Loading post" style={{ gap: 14, padding: 16 }}>
      <Skeleton height={18} width={80} />
      <Skeleton height={34} />
      <Skeleton height={18} width="66%" />
      <Skeleton height="auto" rounded={radius.lg} style={{ aspectRatio: 16 / 9 }} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Skeleton key={i} height={14} />
      ))}
    </View>
  );
}

function Related({ post, refreshKey }: { post: Pick<Post, "type" | "slug">; refreshKey: number }) {
  const { data, initialLoading } = useApi(() => postsApi.related(post, 3), `related:${post.type}:${post.slug}:${refreshKey}`, { cacheKey: cacheKeys.relatedPosts(post.type, post.slug, 3) });
  if (initialLoading)
    return (
      <View style={{ gap: 16 }}>
        <PostCardSkeleton />
        <PostCardSkeleton />
      </View>
    );
  if (!data?.length) return <EmptyState title={`No other ${post.type === "news" ? "news" : "posts"} yet`} />;
  return (
    <View style={{ gap: 16 }}>
      {data.map((p) => (
        <PostCard key={p.id} post={p} />
      ))}
    </View>
  );
}

export function PostDetail({ type, slug }: { type: PostType; slug: string }) {
  const [rk, setRk] = useState(0);
  const { data: post, initialLoading, refetch } = useApi(() => postsApi.getBySlug(type, slug), `${type}:${slug}`, { cacheKey: cacheKeys.post(type, slug) });

  if (initialLoading) return <PostDetailSkeleton />;
  if (!post) {
    return (
      <View style={{ flex: 1, padding: 16, paddingTop: 48, backgroundColor: colors.bg }}>
        <EmptyState title="Post not found" description="It may have been unpublished or moved." action={<Button href={postsIndex(type)}>{`Back to ${LABEL[type]}`}</Button>} />
      </View>
    );
  }

  const url = `${SITE_URL}${webPath(post)}`;
  const updated = post.updatedAt && new Date(post.updatedAt).getTime() - new Date(post.publishedAt).getTime() > 86_400_000 ? post.updatedAt : null;

  return (
    <Screen
      padded
      onRefresh={() => {
        refetch();
        setRk((k) => k + 1);
      }}
    >
      <Stack.Screen options={{ title: LABEL[type] }} />
      <Pressable accessibilityRole="link" onPress={() => router.push({ pathname: postsIndex(type) as string, params: { category: post.category } } as Href)}>
        <Txt size={14} weight="medium" color="primary">
          {post.category}
        </Txt>
      </Pressable>
      <Txt size={28} weight="semibold" display accessibilityRole="header" style={{ marginTop: 8 }}>
        {post.title}
      </Txt>
      <Txt size={16} color="muted" lineHeight={25} style={{ marginTop: 10 }}>
        {post.excerpt}
      </Txt>
      <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 10, rowGap: 4, marginTop: 12 }}>
        <Txt size={14} color="muted">
          {formatDateIST(post.publishedAt)}
        </Txt>
        <Txt size={14} color="muted">
          ·
        </Txt>
        <Txt size={14} color="muted">
          {post.readingMinutes} min read
        </Txt>
        {updated ? (
          <>
            <Txt size={14} color="muted">
              ·
            </Txt>
            <Txt size={14} color="muted">
              Updated {formatDateIST(updated)}
            </Txt>
          </>
        ) : null}
      </View>

      <CoverArt post={post} style={{ marginTop: 20, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border }} />

      <View style={{ marginTop: 24 }}>
        <RichText html={post.content} />
      </View>

      <View style={{ marginTop: 32, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 16 }}>
        <ShareButtons url={url} title={post.title} />
      </View>

      <Txt size={21} weight="semibold" display accessibilityRole="header" style={{ marginTop: 40, marginBottom: 16 }}>
        More {type === "news" ? "news" : "from the blog"}
      </Txt>
      <Related post={post} refreshKey={rk} />
    </Screen>
  );
}
