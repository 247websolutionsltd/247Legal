import Button from "@/components/button";
import Container from "@/components/custom-container";
import Input from "@/components/custom-input";
import DateTimePicker from "@/components/date-time-picker";
import Header from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { Card, Chip, SectionHeader } from "@/components/ui";
import { Spacing } from "@/constants/theme";
import { usePractice } from "@/context/PracticeContext";
import { COURTS } from "@/data/practice";
import { fullDate } from "@/lib/format";
import { goReplace } from "@/lib/nav";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";

export default function NewHearing() {
  const params = useLocalSearchParams<{ matterId?: string }>();
  const { matters, addHearing, addReminder, findClash } = usePractice();
  const open = matters.filter((m) => m.status !== "closed");
  const [picked, setMatterId] = useState<string | undefined>(params.matterId);
  // data loads asynchronously, so fall back to the first open matter at render time
  const matterId = picked ?? open[0]?.id;
  const matter = matters.find((m) => m.id === matterId);
  const [ts, setTs] = useState<number | null>(null);
  const [courtPicked, setCourt] = useState<string | null>(null);
  const court = courtPicked ?? matter?.court ?? "";
  const [purpose, setPurpose] = useState("");
  const [remind, setRemind] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const clash = ts ? findClash(ts) : undefined;
  const clashMatter = clash ? matters.find((m) => m.id === clash.matterId) : undefined;

  const pickMatter = (id: string) => {
    setMatterId(id);
    setCourt(null);
  };

  const save = () => {
    if (!matterId) return setError("Choose the matter this appearance is for.");
    if (!ts) return setError("Choose a date and time.");
    if (!court.trim()) return setError("Enter or choose the court.");
    if (purpose.trim().length < 3) return setError("Say what the appearance is for (e.g. mention, hearing, judgment).");
    setError(null);
    const h = addHearing({ matterId, ts, court, purpose });
    if (remind) {
      // a reminder the evening before keeps the brief ready
      const eve = new Date(ts);
      eve.setDate(eve.getDate() - 1);
      eve.setHours(17, 0, 0, 0);
      if (eve.getTime() > Date.now()) addReminder({ title: `Prepare for court: ${purpose.trim()}`, ts: eve.getTime(), matterId, priority: "high" });
    }
    goReplace(`/hearing/${h.id}`);
  };

  return (
    <Container edges={["top", "bottom"]}>
      <Header title="Schedule court date" />
      <View style={{ paddingHorizontal: Spacing.three }}>
        <SectionHeader index="01" title="Matter" />
        {open.length === 0 ? (
          <ThemedText type="small" themeColor="textSecondary">Open a matter first, then schedule its court dates.</ThemedText>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.two }}>
            {open.map((m) => (
              <Chip key={m.id} label={m.title} selected={matterId === m.id} onPress={() => pickMatter(m.id)} />
            ))}
          </ScrollView>
        )}

        <View style={{ marginTop: Spacing.four }}>
          <SectionHeader index="02" title="Date and time" />
          <DateTimePicker value={ts} onChange={setTs} weekdaysOnly />
          {ts ? (
            <ThemedText type="smallBold" style={{ marginTop: Spacing.two + 2 }}>{fullDate(ts)}</ThemedText>
          ) : null}
          {clash && (
            <Card alt style={{ marginTop: Spacing.three, flexDirection: "row", alignItems: "center", borderWidth: 1.5 }}>
              <Ionicons name="alert-circle-outline" size={22} />
              <ThemedText type="small" style={{ flex: 1, marginLeft: Spacing.two + 2, lineHeight: 19 }}>
                Clash: you already have "{clashMatter?.title ?? "another matter"}" at {fullDate(clash.ts)} in {clash.court}. You can still save this.
              </ThemedText>
            </Card>
          )}
        </View>

        <View style={{ marginTop: Spacing.four }}>
          <SectionHeader index="03" title="Court" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.two }}>
            {COURTS.map((c) => (
              <Chip key={c} label={c} selected={court === c} onPress={() => setCourt(c)} />
            ))}
          </ScrollView>
          <Input placeholder="Or type another court / room" value={court} onChangeText={setCourt} />
        </View>

        <Input label="Purpose" placeholder="e.g. Hearing of motion on notice" value={purpose} onChangeText={setPurpose} error={error} />

        <View style={{ flexDirection: "row", alignItems: "center", marginTop: Spacing.two }}>
          <Chip label={remind ? "Remind me the evening before" : "No reminder"} icon={remind ? "alarm" : "alarm-outline"} selected={remind} onPress={() => setRemind(!remind)} />
        </View>

        <Button title="Add to calendar" icon="arrow-forward" onPress={save} style={{ marginTop: Spacing.four }} />
      </View>
    </Container>
  );
}
