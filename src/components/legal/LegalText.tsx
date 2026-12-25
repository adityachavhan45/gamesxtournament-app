import { useRef, useState, type ReactNode } from "react";
import { Pressable, ScrollView, Text, View, type ScrollViewInstance } from "react-native";
import { router, type Href } from "expo-router";
import { ChevronDown } from "lucide-react-native";
import { IMAGES } from "@/lib/images";
import { alpha, colors, fonts, radius } from "@/theme";
import { PageHero } from "@/components/layout/PageHero";
import { Txt } from "@/components/ui/Txt";

export const LAST_UPDATED = "9 December 2026";

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}
export interface LegalPage {
  title: string;
  intro?: ReactNode;
  sections: LegalSection[];
}

const BODY = alpha(colors.fg, 0.85);

/* Tiny building blocks so the policy text reads like the website's HTML. */
export function P({ children, bold }: { children: ReactNode; bold?: boolean }) {
  return (
    <Txt size={15} lineHeight={24} weight={bold ? "semibold" : "regular"} style={{ color: bold ? colors.fg : BODY }}>
      {children}
    </Txt>
  );
}
export function UL({ children }: { children: ReactNode }) {
  return <View style={{ gap: 6 }}>{children}</View>;
}
export function LI({ children }: { children: ReactNode }) {
  return (
    <View style={{ flexDirection: "row", gap: 8, paddingLeft: 4 }}>
      <Txt size={15} lineHeight={24} style={{ color: BODY }}>
        •
      </Txt>
      <Txt size={15} lineHeight={24} style={{ flex: 1, color: BODY }}>
        {children}
      </Txt>
    </View>
  );
}
export function B({ children }: { children: ReactNode }) {
  return <Text style={{ fontFamily: fonts.semibold, color: colors.fg }}>{children}</Text>;
}
export function L({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Text accessibilityRole="link" onPress={() => router.push(href as Href)} style={{ color: colors.primary, textDecorationLine: "underline" }}>
      {children}
    </Text>
  );
}
/** Placeholder marker for details the operator must fill in (same as the website). */
export function Edit({ children }: { children: ReactNode }) {
  return <Text style={{ color: colors.warning, backgroundColor: alpha(colors.warning, 0.2) }}>[EDIT: {children}]</Text>;
}

export function CompanyDetails() {
  return (
    <UL>
      <LI>
        Company: <Edit>Registered company name</Edit>
      </LI>
      <LI>
        Registered address: <Edit>Full registered address, City, State, PIN</Edit>
      </LI>
      <LI>
        GSTIN: <Edit>GST number</Edit>
      </LI>
      <LI>
        Email: <Edit>support email</Edit>
      </LI>
    </UL>
  );
}

export function GrievanceOfficer() {
  return (
    <UL>
      <LI>
        Name: <Edit>Grievance Officer name</Edit>
      </LI>
      <LI>
        Email: <Edit>grievance email</Edit>
      </LI>
      <LI>
        Address: <Edit>Postal address</Edit>
      </LI>
      <LI>Working hours: Monday–Friday, 10:00 AM – 6:00 PM IST</LI>
    </UL>
  );
}

/** Policy page: hero, intro, a collapsed "Contents" list that jumps to a section, then the numbered sections. */
export function LegalLayout({ page }: { page: LegalPage }) {
  const scroll = useRef<ScrollViewInstance>(null);
  const offsets = useRef<Record<string, number>>({});
  const listY = useRef(0);
  const heroH = useRef(0);
  const [tocOpen, setTocOpen] = useState(false);
  const { title, intro, sections } = page;

  return (
    <ScrollView ref={scroll} style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: 40 }}>
      <View onLayout={(e) => (heroH.current = e.nativeEvent.layout.height)}>
      <PageHero
        image={IMAGES.legal}
        eyebrow="Policies"
        title={title}
        description={
          <Txt size={14} style={{ color: alpha(colors.fg, 0.7) }}>
            Last updated: {LAST_UPDATED}
          </Txt>
        }
      />
      </View>
      <View style={{ paddingHorizontal: 16, paddingTop: 24 }}>
        {intro ? <View style={{ borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: 20, marginBottom: 20 }}>{intro}</View> : null}

        <View style={{ borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface }}>
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: tocOpen }} onPress={() => setTocOpen((o) => !o)} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16 }}>
            <Txt size={14} weight="medium" color="muted">
              Contents ({sections.length})
            </Txt>
            <ChevronDown size={18} color={colors.muted} style={{ transform: [{ rotate: tocOpen ? "180deg" : "0deg" }] }} />
          </Pressable>
          {tocOpen ? (
            <View style={{ paddingHorizontal: 16, paddingBottom: 12, gap: 2 }}>
              {sections.map((s, i) => (
                <Pressable key={s.id} accessibilityRole="link" onPress={() => scroll.current?.scrollTo({ y: heroH.current + listY.current + (offsets.current[s.id] ?? 0) - 12, animated: true })} style={{ paddingVertical: 6 }}>
                  <Txt size={14} color="muted">
                    {i + 1}. {s.title}
                  </Txt>
                </Pressable>
              ))}
            </View>
          ) : null}
        </View>

        <View onLayout={(e) => (listY.current = e.nativeEvent.layout.y)} style={{ marginTop: 28, gap: 36 }}>
          {sections.map((s, i) => (
            <View key={s.id} onLayout={(e) => (offsets.current[s.id] = e.nativeEvent.layout.y)}>
              <Txt size={22} weight="semibold" display accessibilityRole="header">
                {i + 1}. {s.title}
              </Txt>
              <View style={{ marginTop: 10, gap: 12 }}>{s.body}</View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
