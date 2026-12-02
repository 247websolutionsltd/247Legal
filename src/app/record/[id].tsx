import Button from "@/components/button";
import Container from "@/components/custom-container";
import Header from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { Badge, Card, DetailRow } from "@/components/ui";
import { Spacing } from "@/constants/theme";
import { usePractice } from "@/context/PracticeContext";
import { useTheme } from "@/hooks/use-theme";
import { fullDate } from "@/lib/format";
import { go } from "@/lib/nav";
import { router, useLocalSearchParams } from "expo-router";
import { Alert, View } from "react-native";

export default function RecordDetail() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { records, matters, clients, removeRecord } = usePractice();
  const r = records.find((x) => x.id === id);
  const m = matters.find((x) => x.id === r?.matterId);
  const c = clients.find((x) => x.id === r?.clientId);

  if (!r) {
    return (
      <Container edges={["top", "bottom"]}>
        <Header title="Record" />
        <ThemedText themeColor="textSecondary" style={{ textAlign: "center", marginTop: Spacing.five }}>We couldn't find that record.</ThemedText>
      </Container>
    );
  }

  const remove = () =>
    Alert.alert("Delete record?", "This permanently removes it from your records.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => { removeRecord(r.id); router.back(); } },
    ]);

  return (
    <Container edges={["top", "bottom"]}>
      <Header title="Record" />
      <View style={{ paddingHorizontal: Spacing.three }}>
        <View style={{ borderWidth: 1.5, borderColor: theme.text, borderRadius: 2, padding: Spacing.four - 4 }}>
          <Badge label={r.kind} />
          <ThemedText type="large" style={{ marginTop: Spacing.three, fontSize: 25, lineHeight: 31 }}>{r.title}</ThemedText>
          <View style={{ height: 1.5, backgroundColor: theme.text, marginVertical: Spacing.three }} />
          <ThemedText style={{ lineHeight: 25 }}>{r.summary}</ThemedText>
        </View>
        <Card style={{ marginTop: Spacing.three, paddingVertical: Spacing.one }}>
          <DetailRow label="Filed" value={fullDate(r.ts)} />
          <DetailRow label="Matter" value={m ? `${m.ref} · ${m.title}` : "Not linked"} />
          <DetailRow label="Client" value={c?.name ?? "Not linked"} last />
        </Card>
        <View style={{ flexDirection: "row", gap: Spacing.two, marginTop: Spacing.four }}>
          {m && <Button small center variant="secondary" iconLeft="briefcase-outline" title="Open matter" onPress={() => go(`/matter/${m.id}`)} style={{ flex: 1 }} />}
          <Button small center variant="danger" iconLeft="trash-outline" title="Delete" onPress={remove} style={{ flex: 1 }} />
        </View>
      </View>
    </Container>
  );
}
