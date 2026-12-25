import { router, useLocalSearchParams } from "expo-router";
import { AuthCard, GoogleAuth } from "@/components/auth/GoogleAuth";
import { Txt } from "@/components/ui/Txt";

export default function RegisterScreen() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  return (
    <AuthCard
      title="Create your account"
      subtitle="It's free. You must be 18+ to play."
      footer={
        <Txt size={14} color="muted">
          Already have an account?{" "}
          <Txt size={14} weight="semibold" color="primary" accessibilityRole="link" onPress={() => router.replace({ pathname: "/login", params: next ? { next } : {} })}>
            Log in
          </Txt>
        </Txt>
      }
    >
      <GoogleAuth mode="register" next={next} />
    </AuthCard>
  );
}
