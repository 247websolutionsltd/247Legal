import Button from "@/components/button";
import Container from "@/components/custom-container";
import Input from "@/components/custom-input";
import Header from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { Chip, SectionHeader } from "@/components/ui";
import { Spacing } from "@/constants/theme";
import { usePractice } from "@/context/PracticeContext";
import { areaMeta, areaOrder, PracticeArea } from "@/data/legal";
import { COURTS } from "@/data/practice";
import { goReplace } from "@/lib/nav";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { go } from "@/lib/nav";

export default function NewMatter() {
  const params = useLocalSearchParams<{ clientId?: string }>();
  const { clients, addMatter } = usePractice();
  const [title, setTitle] = useState("");
  const [pickedClient, setClientId] = useState<string | undefined>(params.clientId);
  const clientId = pickedClient ?? clients[0]?.id;
  const [area, setArea] = useState<PracticeArea>("corporate");
  const [court, setCourt] = useState("");
  const [suitNo, setSuitNo] = useState("");
  const [opposing, setOpposing] = useState("");
  const [value, setValue] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    if (title.trim().length < 4) return setError("Give the matter a title.");
    if (!clientId) return setError("Choose a client, or add one first.");
    setError(null);
    const n = Number(value.replace(/[^0-9.]/g, ""));
    const m = addMatter({ title, clientId, area, court, suitNo, opposing, value: Number.isFinite(n) && n > 0 ? n : undefined, notes });
    goReplace(`/matter/${m.id}`);
  };

  return (
    <Container edges={["top", "bottom"]}>
      <Header title="New matter" />
      <View style={{ paddingHorizontal: Spacing.three }}>
        <Input label="Matter title" placeholder="e.g. Okafor v. Greenfield Estates" value={title} onChangeText={setTitle} error={error} />

        <View style={{ marginTop: Spacing.three }}>
          <SectionHeader title="Client" action="New client" onAction={() => go("/client/new")} />
          {clients.length === 0 ? (
            <ThemedText type="small" themeColor="textSecondary">No clients yet. Add one first.</ThemedText>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.two }}>
              {clients.map((c) => (
                <Chip key={c.id} label={c.name} selected={clientId === c.id} onPress={() => setClientId(c.id)} />
              ))}
            </ScrollView>
          )}
        </View>

        <View style={{ marginTop: Spacing.four }}>
          <SectionHeader title="Type of matter" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.two }}>
            {areaOrder.map((a) => (
              <Chip key={a} label={areaMeta[a].short} icon={areaMeta[a].icon} selected={area === a} onPress={() => setArea(a)} />
            ))}
          </ScrollView>
        </View>

        <View style={{ marginTop: Spacing.four }}>
          <SectionHeader title="Court (optional)" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.two }}>
            {COURTS.map((c) => (
              <Chip key={c} label={c} selected={court === c} onPress={() => setCourt(court === c ? "" : c)} />
            ))}
          </ScrollView>
        </View>

        <Input label="Suit number" placeholder="e.g. LD/2481/2025" autoCapitalize="characters" value={suitNo} onChangeText={setSuitNo} />
        <Input label="Opposing party" placeholder="Name of the other side" value={opposing} onChangeText={setOpposing} />
        <Input label="Claim / fee value" prefix="₦" number placeholder="0" value={value} onChangeText={setValue} />
        <Input desc label="Notes" placeholder="Facts, strategy, anything the file should remember." value={notes} onChangeText={setNotes} />

        <Button title="Open matter" icon="arrow-forward" onPress={save} style={{ marginTop: Spacing.four }} />
      </View>
    </Container>
  );
}
