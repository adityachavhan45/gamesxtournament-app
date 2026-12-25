import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowUpRight, BookOpen, Newspaper } from "lucide-react-native";
import type { Post } from "@/lib/types";
import { formatDateIST } from "@/lib/format";
import { postImage } from "@/lib/images";
import { postPath } from "@/lib/paths";
import { alpha, colors, radius } from "@/theme";
import { Photo } from "@/components/ui/Photo";
import { Skeleton } from "@/components/ui/Skeleton";
import { Txt } from "@/components/ui/Txt";

/** Post cover: the uploaded image (or the default for its type), with a Blog/News label. */
export function CoverArt({ post, style }: { post: Pick<Post, "type" | "title" | "image">; style?: StyleProp<ViewStyle> }) {
  const Icon = post.type === "news" ? Newspaper : BookOpen;
  return (
    <View style={[{ aspectRatio: 16 / 9, overflow: "hidden", backgroundColor: colors.surface2 }, style]}>
      <Photo image={postImage(post)} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} />
      <LinearGradient colors={["transparent", "transparent", alpha(colors.bg, 0.7)]} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} />
      <View style={{ position: "absolute", bottom: 12, left: 12, flexDirection: "row", alignItems: "center", gap: 6, borderRadius: radius.sm, backgroundColor: alpha(colors.bg, 0.75), paddingHorizontal: 8, paddingVertical: 4 }}>
        <Icon size={14} color={colors.fg} />
        <Txt size={12} weight="medium">
          {post.type === "news" ? "News" : "Blog"}
        </Txt>
      </View>
    </View>
  );
}

export function PostCard({ post, featured = false, style }: { post: Post; featured?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={post.title}
      onPress={() => router.push(postPath(post))}
      style={({ pressed }) => [{ overflow: "hidden", borderRadius: radius.lg, borderWidth: 1, borderColor: pressed ? alpha(colors.muted, 0.4) : colors.border, backgroundColor: colors.surface }, style]}
    >
      <CoverArt post={post} style={{ borderBottomWidth: 1, borderBottomColor: colors.border }} />
      <View style={{ padding: featured ? 20 : 16, flex: 1 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: 8, rowGap: 4 }}>
          <Txt size={12} weight="medium" color="primary">
            {post.category}
          </Txt>
          <Txt size={12} color="muted">
            ·
          </Txt>
          <Txt size={12} color="muted">
            {formatDateIST(post.publishedAt)}
          </Txt>
          <Txt size={12} color="muted">
            ·
          </Txt>
          <Txt size={12} color="muted">
            {post.readingMinutes} min read
          </Txt>
          {featured ? (
            <View style={{ marginLeft: "auto", borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 8, paddingVertical: 1 }}>
              <Txt size={11} color="muted">
                Featured
              </Txt>
            </View>
          ) : null}
        </View>
        <Txt size={featured ? 22 : 18} weight="semibold" display style={{ marginTop: 10 }}>
          {post.title}
        </Txt>
        <Txt size={14} color="muted" numberOfLines={featured ? undefined : 3} style={{ marginTop: 6 }}>
          {post.excerpt}
        </Txt>
        <View style={{ alignItems: "flex-end", marginTop: 12 }}>
          <ArrowUpRight size={16} color={colors.muted} />
        </View>
      </View>
    </Pressable>
  );
}

export function PostCardSkeleton() {
  return (
    <View style={{ overflow: "hidden", borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface }}>
      <Skeleton height="auto" rounded={0} style={{ aspectRatio: 16 / 9 }} />
      <View style={{ gap: 10, padding: 16 }}>
        <Skeleton height={12} width="50%" />
        <Skeleton height={22} />
        <Skeleton height={14} />
        <Skeleton height={14} width="66%" />
      </View>
    </View>
  );
}
