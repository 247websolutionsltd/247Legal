import Button from "@/components/button";
import Container from "@/components/custom-container";
import Input from "@/components/custom-input";
import DateTimePicker from "@/components/date-time-picker";
import Header from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { Chip, SectionHeader } from "@/components/ui";
import { Spacing } from "@/constants/theme";
import { usePractice } from "@/context/PracticeContext";
import { fullDate } from "@/lib/format";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";

export default function NewReminder() {
  const params = useLocalSearchParams<{ matterId?: string }>();
  const { matters, addReminder } = usePractice();
  const [title, setTitle] = useState("");
  const [ts, setTs] = useState<number | null>(null);
  const [matterId, setMatterId] = useState<string | undefined>(params.matterId);
  const [high, setHigh] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    if (title.trim().length < 3) return setError("What should we remind you about?");
    if (!ts) return setError("Choose when.");
    setError(null);
    addReminder({ title, ts, matterId, priority: high ? "high" : "normal" });
    router.back();
  };

  return (
    <Container edges={["top", "bottom"]}>
      <Header title="Set reminder" />
      <View style={{ paddingHorizontal: Spacing.three }}>
        <Input label="Reminder" placeholder="e.g. File reply to defence address" value={title} onChangeText={setTitle} error={error} />

        <View style={{ marginTop: Spacing.three }}>
          <SectionHeader title="When" />
          <DateTimePicker value={ts} onChange={setTs} />
          {ts ? <ThemedText type="smallBold" style={{ marginTop: Spacing.two + 2 }}>{fullDate(ts)}</ThemedText> : null}
        </View>

        <View style={{ marginTop: Spacing.four }}>
          <SectionHeader title="Link to a matter (optional)" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.two }}>
            <Chip label="None" selected={!matterId} onPress={() => setMatterId(undefined)} />
            {matters
              .filter((m) => m.status !== "closed")
              .map((m) => (
                <Chip key={m.id} label={m.title} selected={matterId === m.id} onPress={() => setMatterId(m.id)} />
              ))}
          </ScrollView>
        </View>

        <View style={{ flexDirection: "row", marginTop: Spacing.four }}>
          <Chip label="High priority" icon={high ? "flag" : "flag-outline"} selected={high} onPress={() => setHigh(!high)} />
        </View>

        <Button title="Save reminder" icon="arrow-forward" onPress={save} style={{ marginTop: Spacing.four }} />
      </View>
    </Container>
  );
}
