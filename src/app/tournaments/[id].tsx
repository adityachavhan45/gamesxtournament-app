import { useLocalSearchParams } from "expo-router";
import { TournamentDetail } from "@/components/tournament/TournamentDetail";

export default function TournamentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <TournamentDetail key={id} id={id} />;
}
