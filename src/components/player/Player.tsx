import { useState, type ReactNode } from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CalendarClock, Camera, LogIn, Radio, Trophy } from "lucide-react-native";
import { playerAuthApi, userApi, type MyRegistration } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatINR, formatIST, PLATFORM_LABEL } from "@/lib/format";
import { IMAGES } from "@/lib/images";
import { leaderboardPath, tournamentPath } from "@/lib/paths";
import { killPrizeNote } from "@/lib/prizes";
import type { User } from "@/lib/types";
import { ignSchema, nameSchema, phoneSchema, uidSchema } from "@/lib/validation";
import { useApi } from "@/hooks/useApi";
import { useGames } from "@/hooks/useGames";
import { alpha, colors, radius } from "@/theme";
import { Screen } from "@/components/layout/Screen";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Countdown } from "@/components/ui/Countdown";
import { EmptyState } from "@/components/ui/EmptyState";
import { Fieldset, Input } from "@/components/ui/Field";
import { Photo } from "@/components/ui/Photo";
import { Skeleton, SkeletonList } from "@/components/ui/Skeleton";
import { Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { Txt } from "@/components/ui/Txt";
import { GameBadge, StatusBadge, TeamSizeBadge } from "@/components/tournament/GameBadge";
import { RoomDetailsCard } from "@/components/tournament/RoomDetailsCard";
import { TransactionsList, WalletCard } from "@/components/wallet/Wallet";

/** Player-only screens: shows a login prompt until the player is logged in (the website's PlayerGuard). */
export function PlayerGate({ children, next }: { children: ReactNode; next: string }) {
  const { ready, user } = useAuth();
  if (!ready)
    return (
      <View style={{ flex: 1, gap: 14, padding: 16, backgroundColor: colors.bg }}>
        <Skeleton height={140} rounded={radius.xxl} />
        <Skeleton height={160} />
      </View>
    );
  if (!user)
    return (
      <View style={{ flex: 1, justifyContent: "center", padding: 16, backgroundColor: colors.bg }}>
        <EmptyState
          icon={<LogIn size={24} color={colors.muted} />}
          title="Log in to continue"
          description="Log in with Google to join tournaments, see room details and manage your wallet."
          action={
            <View style={{ gap: 8 }}>
              <Button onPress={() => router.push({ pathname: "/login", params: { next } })}>Log in</Button>
              <Button variant="ghost" href="/register">
                Create free account
              </Button>
            </View>
          }
        />
      </View>
    );
  return <>{children}</>;
}

/* ---------------- My matches ---------------- */

function MatchCard({ item, showRoom = false, showResult = false }: { item: MyRegistration; showRoom?: boolean; showResult?: boolean }) {
  const { tournament: t, registration: r, result } = item;
  return (
    <View style={{ gap: 12, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, padding: 16 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        <GameBadge game={t.game} />
        <TeamSizeBadge size={t.teamSize} />
        <StatusBadge status={t.status} />
      </View>
      <View style={{ gap: 4 }}>
        <Pressable accessibilityRole="link" onPress={() => router.push(tournamentPath(t))}>
          <Txt size={18} weight="semibold" display>
            {t.title}
          </Txt>
        </Pressable>
        <Txt size={12} color="muted">
          {t.map} · {formatIST(t.startTime)} · Team <Txt size={12}>{r.teamName}</Txt>
        </Txt>
        {t.status === "upcoming" ? (
          <Txt size={14} color="primary">
            Starts in <Countdown target={t.startTime} textProps={{ size: 14, color: "primary" }} />
          </Txt>
        ) : null}
      </View>

      {r.removedAt ? (
        <View style={{ borderRadius: radius.md, backgroundColor: alpha(colors.danger, 0.1), paddingHorizontal: 12, paddingVertical: 8 }}>
          <Txt size={14} color="danger">
            You were removed from this tournament by the organiser.{r.removeReason ? ` Reason: ${r.removeReason}.` : ""}
            {r.paymentStatus === "refunded" ? " Entry fee refunded to your wallet." : ""}
          </Txt>
        </View>
      ) : null}

      {showResult && !r.removedAt ? (
        result ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {(
              [
                ["Rank", `#${result.rank}`],
                ["Kills", String(result.kills)],
                t.survivalBased ? ["Points", String(result.totalPoints)] : ["Per kill", formatINR(t.perKillPrize)],
                ["Prize", result.prize ? formatINR(result.prize) : "-"],
              ] as const
            ).map(([k, v]) => (
              <View key={k} style={{ width: "47%", flexGrow: 1, alignItems: "center", borderRadius: radius.md, backgroundColor: colors.surface2, paddingVertical: 8 }}>
                <Txt size={11} color="muted" style={{ textTransform: "uppercase" }}>
                  {k}
                </Txt>
                <Txt size={18} weight="semibold" display color={k === "Prize" && result.prize ? "gold" : "fg"}>
                  {v}
                </Txt>
                {k === "Prize" && killPrizeNote(result) ? (
                  <Txt size={11} color="muted">
                    {killPrizeNote(result)}
                  </Txt>
                ) : null}
              </View>
            ))}
          </View>
        ) : (
          <Txt size={14} color="muted">
            {t.status === "cancelled" ? "Tournament cancelled. Entry fee refunded." : "Results pending."}
          </Txt>
        )
      ) : null}

      {showRoom && !r.removedAt ? <RoomDetailsCard tournament={t} registered={r.paymentStatus === "paid"} style={{ backgroundColor: colors.surface2 }} /> : null}

      {t.status === "live" || t.status === "completed" ? (
        <Pressable accessibilityRole="link" onPress={() => router.push(leaderboardPath(t))}>
          <Txt size={14} weight="semibold" color="primary">
            View leaderboard →
          </Txt>
        </Pressable>
      ) : null}
    </View>
  );
}

type Tab = "upcoming" | "live" | "completed" | "transactions";

export function Dashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>("upcoming");
  const [txKey, setTxKey] = useState(0);
  const [rk, setRk] = useState(0);
  const { data, initialLoading } = useApi(() => userApi.myRegistrations(), `mine:${user?.id}:${rk}`, { cacheKey: user ? `mine:${user.id}` : undefined });

  const groups = {
    upcoming: data?.filter((d) => d.tournament.status === "upcoming") ?? [],
    live: data?.filter((d) => d.tournament.status === "live") ?? [],
    completed: (data?.filter((d) => d.tournament.status === "completed" || d.tournament.status === "cancelled") ?? []).reverse(),
  };
  const empty = {
    upcoming: { icon: <CalendarClock size={24} color={colors.muted} />, title: "No upcoming matches", description: "Join a tournament to see it here." },
    live: { icon: <Radio size={24} color={colors.muted} />, title: "Nothing live right now", description: "Your live matches appear here with room details." },
    completed: { icon: <Trophy size={24} color={colors.muted} />, title: "No completed matches yet", description: "Results and prizes show up after your first match." },
  };

  return (
    <Screen
      padded
      onRefresh={() => {
        setRk((k) => k + 1);
        setTxKey((k) => k + 1);
      }}
    >
      <View style={{ overflow: "hidden", borderRadius: radius.xxl, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 20, paddingBottom: 22, paddingTop: 64 }}>
        <Photo image={IMAGES.dashboard} decorative opacity={0.6} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} />
        <LinearGradient colors={[alpha(colors.bg, 0.1), alpha(colors.bg, 0.7), colors.bg]} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} />
        <Txt size={28} weight="semibold" display accessibilityRole="header">
          My matches
        </Txt>
        <Txt size={14} style={{ marginTop: 4, color: alpha(colors.fg, 0.8) }}>
          Hi {user?.name.split(" ")[0]}, here&apos;s everything you&apos;ve joined.
        </Txt>
      </View>

      <View style={{ marginTop: 20 }}>
        <WalletCard showHistory={false} refreshKey={rk} onChange={() => setTxKey((k) => k + 1)} />
      </View>

      <View style={{ marginTop: 20 }}>
        <Tabs
          label="My matches"
          value={tab}
          onChange={(v) => setTab(v as Tab)}
          items={[
            { value: "upcoming", label: "Upcoming", count: data ? groups.upcoming.length : undefined },
            { value: "live", label: "Live", count: data ? groups.live.length : undefined },
            { value: "completed", label: "Completed", count: data ? groups.completed.length : undefined },
            { value: "transactions", label: "Transactions" },
          ]}
        />
      </View>

      <View style={{ marginTop: 16 }}>
        {tab === "transactions" ? (
          <TransactionsList refreshKey={txKey} />
        ) : initialLoading ? (
          <SkeletonList count={3} height={160} gap={12} />
        ) : groups[tab].length === 0 ? (
          <EmptyState {...empty[tab]} action={<Button href="/tournaments">Browse tournaments</Button>} />
        ) : (
          <View style={{ gap: 12 }}>
            {groups[tab].map((item) => (
              <MatchCard key={item.registration.id} item={item} showRoom={tab !== "completed"} showResult={tab === "completed"} />
            ))}
          </View>
        )}
      </View>
    </Screen>
  );
}

/* ---------------- Profile ---------------- */

const optionalUid = z
  .string()
  .trim()
  .refine((v) => v === "" || uidSchema.safeParse(v).success, "Enter a valid game ID (3–40 characters)");

const profileSchema = z.object({
  name: nameSchema,
  phone: phoneSchema,
  ign: ignSchema,
  gameIds: z.record(z.string(), optionalUid),
});
type ProfileValues = z.infer<typeof profileSchema>;

function ProfileForm({ user }: { user: User }) {
  const { refresh } = useAuth();
  const { activeGames, loading: gamesLoading } = useGames();
  const toast = useToast();
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name, phone: user.phone, ign: user.ign ?? "", gameIds: { ...user.gameIds } },
  });

  async function onSubmit(v: ProfileValues) {
    try {
      const updated = await playerAuthApi.updateProfile({
        name: v.name,
        phone: v.phone,
        ign: v.ign,
        gameIds: Object.fromEntries(Object.entries(v.gameIds).filter(([, id]) => id.trim() !== "")),
      });
      refresh(updated);
      reset(v);
      toast.success("Profile updated");
    } catch (e) {
      toast.error("Couldn't update profile", e instanceof Error ? e.message : undefined);
    }
  }

  return (
    <View style={{ gap: 16 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
        <View accessibilityRole="image" accessibilityLabel={`Avatar for ${user.name}`} style={{ width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center", backgroundColor: alpha(colors.primary, 0.2) }}>
          <Txt size={28} weight="semibold" display color="primary">
            {user.name.charAt(0).toUpperCase()}
          </Txt>
        </View>
        <View>
          <Button variant="outline" size="sm" icon={<Camera size={16} color={colors.fg} />} onPress={() => toast.info("Photo upload coming soon")}>
            Change photo
          </Button>
          <Txt size={12} color="muted" style={{ marginTop: 4 }}>
            JPG or PNG, max 2 MB.
          </Txt>
        </View>
      </View>

      <Controller control={control} name="name" render={({ field }) => <Input label="Full name" autoComplete="name" required value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={errors.name?.message} />} />
      <Input label="Email" value={user.email} disabled hint="Contact support to change your email." />
      <Controller
        control={control}
        name="phone"
        render={({ field }) => (
          <Input label="Mobile number" leading="+91" keyboardType="number-pad" maxLength={10} required value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={errors.phone?.message} />
        )}
      />
      <Controller
        control={control}
        name="ign"
        render={({ field }) => (
          <Input label="In-game name" autoCapitalize="none" autoCorrect={false} required hint="Auto-filled when you join a tournament." value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={errors.ign?.message} />
        )}
      />

      <Fieldset legend="Saved game IDs">
        <Txt size={12} color="muted">
          Saved IDs are auto-filled when you join a tournament for that game. Leave blank for games you don&apos;t play.
        </Txt>
        {gamesLoading
          ? [0, 1, 2].map((i) => <Skeleton key={i} height={64} />)
          : activeGames.map((g) => (
              <Controller
                key={g.id}
                control={control}
                name={`gameIds.${g.id}` as const}
                render={({ field }) => (
                  <Input
                    label={`${g.name} ${g.uidLabel}`}
                    placeholder={g.uidPlaceholder}
                    autoCapitalize="none"
                    autoCorrect={false}
                    hint={PLATFORM_LABEL[g.platform]}
                    value={field.value ?? ""}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    error={errors.gameIds?.[g.id]?.message}
                  />
                )}
              />
            ))}
      </Fieldset>

      <Button onPress={handleSubmit(onSubmit)} loading={isSubmitting} disabled={!isDirty} fullWidth>
        Save changes
      </Button>
    </View>
  );
}

export function Profile() {
  const { user, reload } = useAuth();
  const [rk, setRk] = useState(0);
  if (!user) return null;
  return (
    <Screen
      padded
      onRefresh={async () => {
        setRk((k) => k + 1);
        await reload();
      }}
    >
      <Txt size={28} weight="semibold" display accessibilityRole="header" style={{ marginBottom: 20 }}>
        Profile
      </Txt>
      <WalletCard refreshKey={rk} />
      <Card style={{ marginTop: 20 }}>
        <CardHeader title="Account details" />
        <CardBody>
          <ProfileForm key={user.id} user={user} />
        </CardBody>
      </Card>
    </Screen>
  );
}
