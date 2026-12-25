import { View } from "react-native";
import { Stack } from "expo-router";
import { Gamepad2, Scale, ShieldCheck, Users } from "lucide-react-native";
import { IMAGES } from "@/lib/images";
import { colors, radius } from "@/theme";
import { PageHero } from "@/components/layout/PageHero";
import { Container, Screen } from "@/components/layout/Screen";
import { Edit, P } from "@/components/legal/LegalText";
import { Button } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { Txt } from "@/components/ui/Txt";

const VALUES = [
  { icon: Gamepad2, title: "Built for players", text: "Daily lobbies at times that suit students and working gamers, with free tournaments for everyone to practise." },
  { icon: Scale, title: "Skill, not luck", text: "Fixed entry fees and pre-announced prizes based only on performance. No betting or wagering, ever." },
  { icon: ShieldCheck, title: "Fair play first", text: "Manual reviews, reports and strict bans keep cheaters out of our rooms." },
  { icon: Users, title: "Community", text: "From first-time squads to semi-pro teams, GamesX Tournaments is a place to grow and get noticed." },
];

export default function AboutScreen() {
  return (
    <Screen>
      <Stack.Screen options={{ title: "About" }} />
      <PageHero image={IMAGES.about} eyebrow="About us" title="Esports tournaments, run properly." description="Organised lobbies, transparent scoring and prize money paid on time, for every game we host." />
      <Container style={{ paddingTop: 28 }}>
        <Txt size={22} weight="semibold" display accessibilityRole="header">
          About GamesX Tournaments
        </Txt>
        <View style={{ marginTop: 12, gap: 12 }}>
          <P>
            GamesX Tournaments is an Indian esports platform that hosts daily tournaments across mobile and PC games: BGMI, Free Fire MAX, COD Mobile, Valorant, Clash Royale, eFootball and more, with new titles added regularly. We handle registrations, room details, scoring and payouts so players can focus on the game.
          </P>
          <P>
            GamesX Tournaments is operated by <Edit>Registered company name</Edit>, <Edit>city, state</Edit>. Participation is open to Indian residents aged 18 and above.
          </P>
        </View>
        <Photo image={IMAGES.stadium} style={{ marginTop: 24, width: "100%", aspectRatio: 16 / 9, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border }} />
        <View style={{ marginTop: 28, gap: 14 }}>
          {VALUES.map(({ icon: Icon, title, text }) => (
            <View key={title} style={{ borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, padding: 18 }}>
              <Icon size={28} color={colors.primary} />
              <Txt size={19} weight="semibold" display style={{ marginTop: 10 }}>
                {title}
              </Txt>
              <Txt size={14} color="muted" style={{ marginTop: 4 }}>
                {text}
              </Txt>
            </View>
          ))}
        </View>
        <View style={{ marginTop: 28, gap: 10 }}>
          <Button href="/tournaments">Browse tournaments</Button>
          <Button href="/contact" variant="outline">
            Contact us
          </Button>
        </View>
      </Container>
    </Screen>
  );
}
