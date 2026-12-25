import { useState, type ReactNode } from "react";
import { Linking, Text, View } from "react-native";
import { Image } from "expo-image";
import { alpha, colors, fonts, radius } from "@/theme";
import { Txt } from "./Txt";

/**
 * Shows the admin editor's HTML (blog/news posts, game descriptions) with native text.
 * The backend already cleaned it to an allow-list: p br strong b em i u s h1 h2 h3 ol ul li blockquote a img span.
 */

interface El {
  tag: string;
  attrs: Record<string, string>;
  children: Node[];
}
type Node = El | string;

const VOID = new Set(["br", "img"]);
const BLOCK = new Set(["p", "h1", "h2", "h3", "ol", "ul", "li", "blockquote", "img"]);

function decode(s: string): string {
  return s
    .replace(/&nbsp;|&#160;|&#xa0;/gi, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function parseAttrs(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  const re = /([a-zA-Z-:]+)\s*=\s*("([^"]*)"|'([^']*)')/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw))) out[m[1].toLowerCase()] = decode(m[3] ?? m[4] ?? "");
  return out;
}

export function parseHtml(html: string): Node[] {
  const root: El = { tag: "root", attrs: {}, children: [] };
  const stack: El[] = [root];
  const re = /<\/?([a-zA-Z0-9]+)([^>]*)>|([^<]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const top = stack[stack.length - 1];
    if (m[3] !== undefined) {
      top.children.push(decode(m[3]));
      continue;
    }
    const tag = m[1].toLowerCase();
    if (m[0].startsWith("</")) {
      const i = stack.map((e) => e.tag).lastIndexOf(tag);
      if (i > 0) stack.length = i;
      continue;
    }
    const el: El = { tag, attrs: parseAttrs(m[2]), children: [] };
    top.children.push(el);
    if (!VOID.has(tag) && !m[2].trim().endsWith("/")) stack.push(el);
  }
  return root.children;
}

function openLink(href?: string) {
  if (href && /^(https?:|mailto:|tel:)/i.test(href)) void Linking.openURL(href);
}

/** Inline content → nested <Text>. Whitespace is collapsed like HTML does. */
function inline(nodes: Node[], key = ""): ReactNode[] {
  return nodes.map((n, i) => {
    const k = `${key}${i}`;
    if (typeof n === "string") return n.replace(/\s+/g, " ");
    const kids = inline(n.children, `${k}-`);
    switch (n.tag) {
      case "br":
        return "\n";
      // Plain <Text> so size and colour are inherited from the surrounding block.
      case "strong":
      case "b":
        return (
          <Text key={k} style={{ fontFamily: fonts.semibold, color: colors.fg }}>
            {kids}
          </Text>
        );
      case "em":
      case "i":
        return (
          <Text key={k} style={{ fontStyle: "italic" }}>
            {kids}
          </Text>
        );
      case "u":
        return (
          <Text key={k} style={{ textDecorationLine: "underline" }}>
            {kids}
          </Text>
        );
      case "s":
        return (
          <Text key={k} style={{ textDecorationLine: "line-through" }}>
            {kids}
          </Text>
        );
      case "a":
        return (
          <Text key={k} style={{ color: colors.primary, textDecorationLine: "underline" }} onPress={() => openLink(n.attrs.href)} accessibilityRole="link">
            {kids}
          </Text>
        );
      default:
        return kids;
    }
  });
}

function RichImage({ src, alt }: { src?: string; alt?: string }) {
  const [ratio, setRatio] = useState(16 / 9);
  if (!src || !/^https?:/i.test(src)) return null;
  return (
    <Image
      source={{ uri: src }}
      accessibilityLabel={alt}
      contentFit="contain"
      onLoad={(e) => e.source.width && e.source.height && setRatio(e.source.width / e.source.height)}
      style={{ width: "100%", aspectRatio: ratio, borderRadius: radius.lg, backgroundColor: colors.surface2, marginVertical: 8 }}
    />
  );
}

const TEXT = { size: 16, lineHeight: 26, style: { color: alpha(colors.fg, 0.85) } };

/** Splits a block's children into text runs and images (an <img> can't live inside <Text>). */
function runs(nodes: Node[]): (Node[] | El)[] {
  const out: (Node[] | El)[] = [];
  let cur: Node[] = [];
  const flush = () => {
    if (cur.some((n) => typeof n !== "string" || n.trim())) out.push(cur);
    cur = [];
  };
  const walk = (list: Node[]) => {
    for (const n of list) {
      if (typeof n !== "string" && n.tag === "img") {
        flush();
        out.push(n);
      } else cur.push(n);
    }
  };
  walk(nodes);
  flush();
  return out;
}

function Block({ node, index, ordered }: { node: Node; index: number; ordered?: boolean }) {
  if (typeof node === "string") {
    return node.trim() ? <Txt {...TEXT}>{node.replace(/\s+/g, " ").trim()}</Txt> : null;
  }
  const textLike = (size: number, extra: object = {}) =>
    runs(node.children).map((r, i) =>
      Array.isArray(r) ? (
        <Txt key={i} {...TEXT} size={size} {...extra}>
          {inline(r)}
        </Txt>
      ) : (
        <RichImage key={i} src={r.attrs.src} alt={r.attrs.alt} />
      ),
    );

  switch (node.tag) {
    case "h1":
    case "h2":
      return <View style={{ marginTop: 12 }}>{textLike(22, { display: true, weight: "semibold", lineHeight: 30, style: { color: colors.fg } })}</View>;
    case "h3":
      return <View style={{ marginTop: 8 }}>{textLike(18, { display: true, weight: "semibold", lineHeight: 26, style: { color: colors.fg } })}</View>;
    case "blockquote":
      return <View style={{ borderLeftWidth: 3, borderLeftColor: colors.primary, paddingLeft: 12 }}>{textLike(16, { style: { color: colors.muted, fontFamily: fonts.regular } })}</View>;
    case "ul":
    case "ol":
      return (
        <View style={{ gap: 6 }}>
          {node.children
            .filter((c): c is El => typeof c !== "string" && c.tag === "li")
            .map((li, i) => (
              <Block key={i} node={li} index={i} ordered={node.tag === "ol"} />
            ))}
        </View>
      );
    case "li":
      return (
        <View style={{ flexDirection: "row", gap: 8, paddingLeft: 4 }}>
          <Txt {...TEXT}>{ordered ? `${index + 1}.` : "•"}</Txt>
          <View style={{ flex: 1 }}>{textLike(16)}</View>
        </View>
      );
    case "img":
      return <RichImage src={node.attrs.src} alt={node.attrs.alt} />;
    default:
      return <View>{textLike(16)}</View>;
  }
}

export function RichText({ html }: { html: string }) {
  const nodes = parseHtml(html);
  // Loose inline nodes at the top level are grouped into paragraphs.
  const blocks: Node[] = [];
  let loose: Node[] = [];
  const flush = () => {
    if (loose.some((n) => typeof n !== "string" || n.trim())) blocks.push({ tag: "p", attrs: {}, children: loose });
    loose = [];
  };
  for (const n of nodes) {
    if (typeof n !== "string" && BLOCK.has(n.tag)) {
      flush();
      blocks.push(n);
    } else loose.push(n);
  }
  flush();
  return (
    <View style={{ gap: 14 }}>
      {blocks.map((b, i) => (
        <Block key={i} node={b} index={i} />
      ))}
    </View>
  );
}

/** Rough reading time (≈200 words a minute), at least 1 minute. */
export function readingMinutes(html: string): number {
  const words = html.replace(/<[^>]*>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
