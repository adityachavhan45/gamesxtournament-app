import { useLocalSearchParams } from "expo-router";
import { GameDetail } from "@/components/game/GameDetail";

export default function GameScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <GameDetail key={id} id={id} />;
}
