import Button from "@/components/button";
import Container from "@/components/custom-container";
import Input from "@/components/custom-input";
import Header from "@/components/header";
import { Chip, SectionHeader } from "@/components/ui";
import { Spacing } from "@/constants/theme";
import { usePractice } from "@/context/PracticeContext";
import { RecordKind, recordKindIcon, recordKinds } from "@/data/practice";
import { goReplace } from "@/lib/nav";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";

export default function NewRecord() {
  const params = useLocalSearchParams<{ matterId?: string }>();
  const { matters, addRecord } = usePractice();
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<RecordKind>("File note");
  const [matterId, setMatterId] = useState<string | undefined>(params.matterId);
  const [summary, setSummary] = useState("");
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    if (title.trim().length < 3) return setError("Give the record a title.");
    if (summary.trim().length < 5) return setError("Add a short summary or note.");
    setError(null);
    const matter = matters.find((m) => m.id === matterId);
    const r = addRecord({ title, kind, matterId, clientId: matter?.clientId, summary });
    goReplace(`/record/${r.id}`);
  };

  return (
    <Container edges={["top", "bottom"]}>
      <Header title="New record" />
      <View style={{ paddingHorizontal: Spacing.three }}>
        <Input label="Title" placeholder="e.g. Reply to statement of defence" value={title} onChangeText={setTitle} />

        <View style={{ marginTop: Spacing.three }}>
          <SectionHeader title="Type" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.two }}>
            {recordKinds.map((k) => (
              <Chip key={k} label={k} icon={recordKindIcon[k]} selected={kind === k} onPress={() => setKind(k)} />
            ))}
          </ScrollView>
        </View>

        <View style={{ marginTop: Spacing.four }}>
          <SectionHeader title="File under matter" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.two }}>
            <Chip label="None" selected={!matterId} onPress={() => setMatterId(undefined)} />
            {matters.map((m) => (
              <Chip key={m.id} label={m.title} selected={matterId === m.id} onPress={() => setMatterId(m.id)} />
            ))}
          </ScrollView>
        </View>

        <Input desc label="Summary / note" placeholder="What does this record say or do? Key dates, orders, next steps." value={summary} onChangeText={setSummary} error={error} />
        <Button title="Save record" icon="arrow-forward" onPress={save} style={{ marginTop: Spacing.four }} />
      </View>
    </Container>
  );
}
