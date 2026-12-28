import { Pressable, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ChevronLeft, ChevronRight, FileText } from "lucide-react-native";
import { postsApi } from "@/lib/api";
import type { PostType } from "@/lib/types";
import { useApi } from "@/hooks/useApi";
import { cacheKeys } from "@/lib/api/cacheKeys";
import { colors, radius } from "@/theme";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tabs } from "@/components/ui/Tabs";
import { Txt } from "@/components/ui/Txt";
import { PostCard, PostCardSkeleton } from "./PostCard";

/** Odd on purpose: page 1 shows the newest post as "featured" (same as the website). */
const PAGE_SIZE = 7;

export function PostsIndexSkeleton() {
  return (
    <View accessibilityLabel="Loading posts" style={{ gap: 16 }}>
      <Skeleton height={260} rounded={radius.lg} />
      <PostCardSkeleton />
      <PostCardSkeleton />
    </View>
  );
}

/** Category chips + featured post + list + pages. Category and page live in the route params (?category=&page=). */
export function PostsIndex({ type, refreshKey }: { type: PostType; refreshKey: number }) {
  const params = useLocalSearchParams<{ category?: string; page?: string }>();
  const category = params.category || undefined;
  const page = Math.max(1, Number(params.page) || 1);

  const cats = useApi(() => postsApi.categories(type), `cats:${type}:${refreshKey}`, { cacheKey: cacheKeys.postCategories(type) });
  const featured = useApi(() => postsApi.latest(type, 1), `featured:${type}:${refreshKey}`, { cacheKey: cacheKeys.latestPosts(type, 1) });
  const list = useApi(() => postsApi.list({ type, category, page, pageSize: PAGE_SIZE }), `${type}:${category}:${page}:${refreshKey}`, { cacheKey: cacheKeys.postList(type, category, page, PAGE_SIZE) });

  const showFeatured = page === 1 && !category && !!featured.data?.[0];
  const featuredId = showFeatured ? featured.data![0].id : null;
  const items = list.data?.items.filter((p) => p.id !== featuredId) ?? [];
  const totalPages = list.data?.totalPages ?? 1;

  const go = (changes: { category?: string; page?: string }) => router.setParams(changes);

  return (
    <View style={{ gap: 20 }}>
      <Tabs
        label="Categories"
        value={category ?? ""}
        onChange={(v) => go({ category: v || undefined, page: undefined })}
        items={[{ value: "", label: "All" }, ...(cats.data ?? []).map((c) => ({ value: c, label: c }))]}
      />

      {list.initialLoading ? (
        <PostsIndexSkeleton />
      ) : !list.data?.total ? (
        <EmptyState icon={<FileText size={24} color={colors.muted} />} title="No posts here yet" description={category ? "Try another category." : "Check back soon."} />
      ) : (
        <>
          {showFeatured ? <PostCard post={featured.data![0]} featured /> : null}
          {items.length > 0 ? (
            <View style={{ gap: 16, opacity: list.loading ? 0.6 : 1 }}>
              {items.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </View>
          ) : null}
          {totalPages > 1 ? (
            <View accessibilityLabel="Pagination" style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <PageButton label="Previous page" disabled={page <= 1} onPress={() => go({ page: page - 1 <= 1 ? undefined : String(page - 1) })}>
                <ChevronLeft size={16} color={page <= 1 ? colors.border : colors.fg} />
              </PageButton>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => {
                const active = n === list.data!.page;
                return (
                  <PageButton key={n} label={`Page ${n}`} active={active} onPress={() => go({ page: n === 1 ? undefined : String(n) })}>
                    <Txt size={14} weight={active ? "semibold" : "regular"} color={active ? "primaryFg" : "fg"}>
                      {n}
                    </Txt>
                  </PageButton>
                );
              })}
              <PageButton label="Next page" disabled={page >= totalPages} onPress={() => go({ page: String(page + 1) })}>
                <ChevronRight size={16} color={page >= totalPages ? colors.border : colors.fg} />
              </PageButton>
            </View>
          ) : null}
        </>
      )}
    </View>
  );
}

function PageButton({ children, label, onPress, disabled, active }: { children: React.ReactNode; label: string; onPress: () => void; disabled?: boolean; active?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected: active }}
      disabled={disabled}
      onPress={onPress}
      style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center", borderRadius: radius.md, borderWidth: 1, borderColor: active ? colors.primary : colors.border, backgroundColor: active ? colors.primary : "transparent" }}
    >
      {children}
    </Pressable>
  );
}
