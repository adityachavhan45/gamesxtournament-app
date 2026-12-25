import { PlayerGate, Profile } from "@/components/player/Player";

export default function ProfileScreen() {
  return (
    <PlayerGate next="/profile">
      <Profile />
    </PlayerGate>
  );
}
