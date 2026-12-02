import Avatar from "@/components/avatar";
import Button from "@/components/button";
import Container from "@/components/custom-container";
import Header from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { Badge, Card, DetailRow, RuledDecor } from "@/components/ui";
import { Fonts, Radius, Spacing } from "@/constants/theme";
import { useLegal } from "@/context/LegalContext";
import { getLawyer, modeMeta } from "@/data/legal";
import { useTheme } from "@/hooks/use-theme";
import { dateParts, formatMoney, fullDate, timeLabel, untilLabel } from "@/lib/format";
import { go, goWith } from "@/lib/nav";
import { useLocalSearchParams } from "expo-router";
import { Alert, View } from "react-native";

export default function ConsultationDetail() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { consultations, cancelConsultation } = useLegal();
  const c = consultations.find((x) => x.id === id);
  const lawyer = getLawyer(c?.lawyerId);

  if (!c || !lawyer) {
    return (
      <Container edges={["top", "bottom"]}>
        <Header title="Consultation" />
        <ThemedText themeColor="textSecondary" style={{ textAlign: "center", marginTop: Spacing.five }}>
          We couldn't find that consultation.
        </ThemedText>
      </Container>
    );
  }

  const parts = dateParts(c.ts);
  const live = c.status === "upcoming";
  const joinable = live && (c.mode === "video" || c.mode === "phone");

  const cancel = () =>
    Alert.alert("Cancel consultation?", "You can cancel free of charge up to 2 hours before the start time.", [
      { text: "Keep it", style: "cancel" },
      {
        text: "Cancel consultation",
        style: "destructive",
        onPress: () => {
          cancelConsultation(c.id);
        },
      },
    ]);

  return (
    <Container edges={["top", "bottom"]}>
      <Header title="Consultation" />
      <View style={{ paddingHorizontal: Spacing.three }}>
        <View style={{ backgroundColor: theme.hero, borderRadius: Radius.lg, padding: Spacing.four - 4, overflow: "hidden" }}>
          <RuledDecor glyph={false} />
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <ThemedText type="label" style={{ color: theme.heroMuted }}>
              {c.reference}
            </ThemedText>
            <Badge onHero filled={live} label={c.status === "upcoming" ? untilLabel(c.ts) : c.status} />
          </View>
          <View style={{ flexDirection: "row", alignItems: "flex-end", marginTop: Spacing.three }}>
            <ThemedText style={{ color: theme.heroText, fontFamily: Fonts.serif, fontSize: 64, lineHeight: 68, fontWeight: "700", letterSpacing: -2 }}>{parts.day}</ThemedText>
            <View style={{ marginLeft: Spacing.three, paddingBottom: 8 }}>
              <ThemedText type="label" style={{ color: theme.heroText }}>
                {parts.weekday} · {parts.month}
              </ThemedText>
              <ThemedText type="big" style={{ color: theme.heroText, marginTop: 2 }}>
                {timeLabel(c.ts)}
              </ThemedText>
            </View>
          </View>
        </View>

        <Card style={{ marginTop: Spacing.three, flexDirection: "row", alignItems: "center" }} onPress={() => goWith("/lawyers/[id]", { id: lawyer.id })}>
          <Avatar name={lawyer.name} size={50} solid />
          <View style={{ flex: 1, marginLeft: Spacing.three }}>
            <ThemedText type="big" style={{ fontSize: 18 }}>
              {lawyer.name}
            </ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              {lawyer.title}
            </ThemedText>
          </View>
        </Card>

        <Card style={{ marginTop: Spacing.three }}>
          <ThemedText type="label" themeColor="textSecondary">
            Your note
          </ThemedText>
          <ThemedText style={{ marginTop: Spacing.two, lineHeight: 23 }}>{c.topic}</ThemedText>
        </Card>

        <Card style={{ marginTop: Spacing.three, paddingVertical: Spacing.one }}>
          <DetailRow label="When" value={fullDate(c.ts)} />
          <DetailRow label="Format" value={modeMeta[c.mode].label} />
          <DetailRow label="Length" value="30 minutes" />
          <DetailRow label="Fee" value={formatMoney(c.fee)} last />
        </Card>

        {live && (
          <View style={{ marginTop: Spacing.four, gap: Spacing.three - 4 }}>
            {joinable && (
              <Button
                title={c.mode === "video" ? "Join video call" : "Start phone call"}
                iconLeft={modeMeta[c.mode].icon}
                onPress={() =>
                  Alert.alert(
                    c.mode === "video" ? "Video room" : "Phone call",
                    "The call room opens here once your video/telephony provider is connected. The lawyer will also receive a reminder.",
                  )
                }
              />
            )}
            <Button variant="secondary" title="Message lawyer" iconLeft="chatbubble-outline" onPress={() => go(`/messages/${lawyer.id}`)} />
            <Button variant="danger" title="Cancel consultation" onPress={cancel} />
          </View>
        )}
        {!live && (
          <Button title="Book again" icon="arrow-forward" onPress={() => goWith("/book/[id]", { id: lawyer.id })} style={{ marginTop: Spacing.four }} />
        )}
      </View>
    </Container>
  );
}
