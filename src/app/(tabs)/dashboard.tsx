import { Dashboard, PlayerGate } from "@/components/player/Player";

export default function DashboardScreen() {
  return (
    <PlayerGate next="/dashboard">
      <Dashboard />
    </PlayerGate>
  );
}
