import { useLocalSearchParams } from "expo-router";
import { Leaderboard } from "@/components/tournament/Leaderboard";

export default function LeaderboardScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Leaderboard key={id} id={id} />;
}
