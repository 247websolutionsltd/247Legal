import Button from "@/components/button";
import Container from "@/components/custom-container";
import Input from "@/components/custom-input";
import DateTimePicker from "@/components/date-time-picker";
import Header from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { Badge, Card, DetailRow, RuledDecor } from "@/components/ui";
import { DateBlock } from "@/components/practice-bits";
import { Radius, Spacing } from "@/constants/theme";
import { usePractice } from "@/context/PracticeContext";
import { hearingStatusLabel } from "@/data/practice";
import { useTheme } from "@/hooks/use-theme";
import { fullDate, timeLabel, untilLabel } from "@/lib/format";
import { go } from "@/lib/nav";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

export default function HearingDetail() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { hearings, matters, clients, updateHearing } = usePractice();
  const h = hearings.find((x) => x.id === id);
  const m = matters.find((x) => x.id === h?.matterId);
  const client = clients.find((c) => c.id === m?.clientId);
  const [mode, setMode] = useState<"none" | "outcome" | "adjourn">("none");
  const [outcome, setOutcome] = useState("");
  const [nextTs, setNextTs] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!h) {
    return (
      <Container edges={["top", "bottom"]}>
        <Header title="Court date" />
        <ThemedText themeColor="textSecondary" style={{ textAlign: "center", marginTop: Spacing.five }}>We couldn't find that court date.</ThemedText>
      </Container>
    );
  }
  const live = h.status === "scheduled";

  const saveHeld = () => {
    updateHearing(h.id, { status: "held", outcome });
    setMode("none");
  };
  const saveAdjourn = () => {
    if (!nextTs) return setError("Choose the new date.");
    if (nextTs <= h.ts) return setError("The new date must be after this one.");
    setError(null);
    updateHearing(h.id, { status: "adjourned", outcome: outcome || "Adjourned.", nextTs });
    setMode("none");
  };

  return (
    <Container edges={["top", "bottom"]}>
      <Header title="Court date" />
      <View style={{ paddingHorizontal: Spacing.three }}>
        <View style={{ backgroundColor: theme.hero, borderRadius: Radius.lg, padding: Spacing.four - 4, overflow: "hidden" }}>
          <RuledDecor glyph={false} />
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <ThemedText type="label" style={{ color: theme.heroMuted }}>{timeLabel(h.ts)}</ThemedText>
            <Badge onHero filled label={live ? untilLabel(h.ts) : hearingStatusLabel[h.status]} />
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", marginTop: Spacing.three }}>
            <DateBlock ts={h.ts} onHero />
            <View style={{ flex: 1, marginLeft: Spacing.three }}>
              <ThemedText type="big" style={{ color: theme.heroText }}>{h.purpose}</ThemedText>
              <ThemedText type="small" style={{ color: theme.heroMuted, marginTop: 2 }}>{h.court}</ThemedText>
            </View>
          </View>
        </View>

        {m && (
          <Card style={{ marginTop: Spacing.three }} onPress={() => go(`/matter/${m.id}`)}>
            <ThemedText type="label" themeColor="textSecondary">Matter</ThemedText>
            <ThemedText type="smallBold" style={{ marginTop: 2 }}>{m.title}</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary" style={{ marginTop: 2 }}>
              {m.suitNo ? `${m.suitNo} · ` : ""}{client?.name}
            </ThemedText>
          </Card>
        )}

        <Card style={{ marginTop: Spacing.three, paddingVertical: Spacing.one }}>
          <DetailRow label="When" value={fullDate(h.ts)} />
          <DetailRow label="Court" value={h.court} />
          <DetailRow label="Status" value={hearingStatusLabel[h.status]} last={!h.outcome} />
          {h.outcome ? <DetailRow label="Outcome" value={h.outcome} last /> : null}
        </Card>

        {live && mode === "none" && (
          <View style={{ marginTop: Spacing.four, gap: Spacing.three - 4 }}>
            <Button title="Record outcome" icon="checkmark" onPress={() => setMode("outcome")} />
            <Button variant="secondary" title="Adjourn to a new date" icon="arrow-forward" onPress={() => setMode("adjourn")} />
            <Button variant="danger" title="Cancel court date" onPress={() => updateHearing(h.id, { status: "cancelled" })} />
          </View>
        )}

        {mode !== "none" && (
          <Card style={{ marginTop: Spacing.four }}>
            <ThemedText type="label" themeColor="textSecondary">{mode === "outcome" ? "What happened?" : "Adjourn"}</ThemedText>
            <Input desc placeholder={mode === "outcome" ? "Orders made, next steps, anything for the file." : "Reason for the adjournment."} value={outcome} onChangeText={setOutcome} />
            {mode === "adjourn" && (
              <View style={{ marginTop: Spacing.two }}>
                <ThemedText type="label" themeColor="textSecondary" style={{ marginBottom: Spacing.two }}>New date</ThemedText>
                <DateTimePicker value={nextTs} onChange={setNextTs} days={120} weekdaysOnly />
                {nextTs ? <ThemedText type="smallBold" style={{ marginTop: Spacing.two }}>{fullDate(nextTs)}</ThemedText> : null}
                {error ? <ThemedText type="caption" style={{ marginTop: Spacing.two, fontWeight: "700" }}>{error}</ThemedText> : null}
              </View>
            )}
            <View style={{ flexDirection: "row", gap: Spacing.two, marginTop: Spacing.three }}>
              <Button small center variant="secondary" title="Cancel" onPress={() => setMode("none")} style={{ flex: 1 }} />
              <Button small center title={mode === "outcome" ? "Save outcome" : "Adjourn & rebook"} onPress={mode === "outcome" ? saveHeld : saveAdjourn} style={{ flex: 1.5 }} />
            </View>
          </Card>
        )}
      </View>
    </Container>
  );
}
