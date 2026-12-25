import { useState } from "react";
import { Linking, Pressable, View } from "react-native";
import { Stack } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Clock, Mail } from "lucide-react-native";
import { supportApi } from "@/lib/api";
import { IMAGES } from "@/lib/images";
import { emailSchema, nameSchema } from "@/lib/validation";
import { alpha, colors, radius } from "@/theme";
import { PageHero } from "@/components/layout/PageHero";
import { Container, Screen } from "@/components/layout/Screen";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { Txt } from "@/components/ui/Txt";

const EMAIL = "gamesxtournaments@gmail.com";

const TOPICS = [
  { value: "payment", label: "Payment / refund" },
  { value: "dispute", label: "Match dispute" },
  { value: "account", label: "Account" },
  { value: "partnership", label: "Partnership" },
  { value: "other", label: "Other" },
];

const schema = z.object({
  name: nameSchema,
  email: emailSchema,
  topic: z.string().min(1, "Please choose a topic"),
  message: z.string().trim().min(20, "Please write at least 20 characters").max(2000, "Message is too long"),
});
type Values = z.infer<typeof schema>;

/** Same form as the website (which also doesn't send it anywhere yet: supportApi is a placeholder there too). */
function ContactForm() {
  const toast = useToast();
  const [ticket, setTicket] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", email: "", topic: "", message: "" } });

  async function onSubmit(v: Values) {
    try {
      const res = await supportApi.submitContact(v);
      setTicket(res.ticketId);
      reset();
      toast.success("Message sent", `Ticket ${res.ticketId}`);
    } catch {
      toast.error("Couldn't send message. Please try again.");
    }
  }

  if (ticket)
    return (
      <View accessibilityLiveRegion="polite" style={{ alignItems: "center", gap: 12, borderRadius: radius.lg, borderWidth: 1, borderColor: alpha(colors.success, 0.4), backgroundColor: alpha(colors.success, 0.1), padding: 24 }}>
        <CheckCircle2 size={40} color={colors.success} />
        <Txt size={20} weight="semibold" display center>
          Thanks! We&apos;ve got your message.
        </Txt>
        <Txt size={14} color="muted" center>
          Your ticket ID is <Txt size={14} weight="semibold">{ticket}</Txt>. We usually reply within 24 hours.
        </Txt>
        <Button variant="outline" onPress={() => setTicket(null)}>
          Send another message
        </Button>
      </View>
    );

  return (
    <View style={{ gap: 16 }}>
      <Controller control={control} name="name" render={({ field }) => <Input label="Name" autoComplete="name" required value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={errors.name?.message} />} />
      <Controller
        control={control}
        name="email"
        render={({ field }) => (
          <Input label="Email" keyboardType="email-address" autoCapitalize="none" autoComplete="email" required value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={errors.email?.message} />
        )}
      />
      <Controller control={control} name="topic" render={({ field }) => <Select label="Topic" required placeholder="Select a topic" options={TOPICS} value={field.value} onChange={field.onChange} error={errors.topic?.message} />} />
      <Controller
        control={control}
        name="message"
        render={({ field }) => (
          <Input label="Message" multiline required hint="For disputes, include the tournament name and your team name." value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={errors.message?.message} />
        )}
      />
      <Button onPress={handleSubmit(onSubmit)} loading={isSubmitting} fullWidth>
        Send message
      </Button>
    </View>
  );
}

export default function ContactScreen() {
  return (
    <Screen>
      <Stack.Screen options={{ title: "Contact" }} />
      <PageHero image={IMAGES.contact} eyebrow="Support" title="Contact us" description="Questions, disputes or feedback? A real person from our team will get back to you." />
      <Container style={{ paddingTop: 24, gap: 24 }}>
        <View style={{ gap: 14, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, padding: 18 }}>
          <Pressable accessibilityRole="link" onPress={() => Linking.openURL(`mailto:${EMAIL}`)} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Mail size={16} color={colors.primary} />
            <Txt size={14}>{EMAIL}</Txt>
          </Pressable>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Clock size={16} color={colors.primary} />
            <Txt size={14}>Mon–Sat, 10 AM – 8 PM IST</Txt>
          </View>
        </View>
        <ContactForm />
      </Container>
    </Screen>
  );
}
