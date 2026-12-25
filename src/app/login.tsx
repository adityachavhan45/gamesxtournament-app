import { router, useLocalSearchParams } from "expo-router";
import { AuthCard, GoogleAuth } from "@/components/auth/GoogleAuth";
import { Txt } from "@/components/ui/Txt";

export default function LoginScreen() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to join tournaments and get room details."
      footer={
        <Txt size={14} color="muted">
          New to GamesX Tournaments?{" "}
          <Txt size={14} weight="semibold" color="primary" accessibilityRole="link" onPress={() => router.replace({ pathname: "/register", params: next ? { next } : {} })}>
            Create an account
          </Txt>
        </Txt>
      }
    >
      <GoogleAuth mode="login" next={next} />
    </AuthCard>
  );
}
