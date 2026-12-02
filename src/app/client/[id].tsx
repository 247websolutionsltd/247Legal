import Avatar from "@/components/avatar";
import Button from "@/components/button";
import Container from "@/components/custom-container";
import Header from "@/components/header";
import { MatterCard } from "@/components/practice-bits";
import { ThemedText } from "@/components/themed-text";
import { Badge, Card, DetailRow, SectionHeader } from "@/components/ui";
import { Spacing } from "@/constants/theme";
import { usePractice } from "@/context/PracticeContext";
import { recordKindIcon } from "@/data/practice";
import { useTheme } from "@/hooks/use-theme";
import { shortDate } from "@/lib/format";
import { go, goWith } from "@/lib/nav";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { Linking, TouchableOpacity, View } from "react-native";

export default function ClientDetail() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { clients, matters, records } = usePractice();
  const c = clients.find((x) => x.id === id);

  if (!c) {
    return (
      <Container edges={["top", "bottom"]}>
        <Header title="Client" />
        <ThemedText themeColor="textSecondary" style={{ textAlign: "center", marginTop: Spacing.five }}>We couldn't find that client.</ThemedText>
      </Container>
    );
  }
  const cm = matters.filter((m) => m.clientId === c.id);
  const cr = records.filter((r) => r.clientId === c.id).sort((a, b) => b.ts - a.ts);

  return (
    <Container edges={["top", "bottom"]}>
      <Header title="Client" />
      <View style={{ paddingHorizontal: Spacing.three }}>
        <View style={{ alignItems: "center" }}>
          <Avatar name={c.name} size={84} solid />
          <ThemedText type="large" style={{ marginTop: Spacing.three, textAlign: "center" }}>{c.name}</ThemedText>
          <View style={{ marginTop: Spacing.two }}>
            <Badge label={c.type === "business" ? "Business" : "Individual"} />
          </View>
        </View>

        <View style={{ flexDirection: "row", gap: Spacing.two, marginTop: Spacing.four }}>
          <Button small center iconLeft="call-outline" title="Call" disabled={!c.phone} onPress={() => Linking.openURL(`tel:${c.phone.replace(/\s/g, "")}`)} style={{ flex: 1 }} />
          <Button small center variant="secondary" iconLeft="mail-outline" title="Email" disabled={!c.email} onPress={() => Linking.openURL(`mailto:${c.email}`)} style={{ flex: 1 }} />
        </View>

        <Card style={{ marginTop: Spacing.four, paddingVertical: Spacing.one }}>
          <DetailRow label="Phone" value={c.phone || "None"} />
          <DetailRow label="Email" value={c.email || "None"} />
          <DetailRow label="Address" value={c.address ?? "None"} />
          <DetailRow label="Client since" value={shortDate(c.since)} last />
        </Card>

        {c.notes ? (
          <Card alt style={{ marginTop: Spacing.three }}>
            <ThemedText type="label" themeColor="textSecondary">Notes</ThemedText>
            <ThemedText style={{ marginTop: Spacing.two, lineHeight: 23 }}>{c.notes}</ThemedText>
          </Card>
        ) : null}

        <View style={{ marginTop: Spacing.four }}>
          <SectionHeader title="Matters" action="New" onAction={() => goWith("/matter/new", { clientId: c.id })} />
          {cm.length === 0 ? (
            <ThemedText type="small" themeColor="textSecondary">No matters for this client yet.</ThemedText>
          ) : (
            <View style={{ gap: Spacing.three - 4 }}>
              {cm.map((m) => (
                <MatterCard key={m.id} matter={m} />
              ))}
            </View>
          )}
        </View>

        {cr.length > 0 && (
          <View style={{ marginTop: Spacing.four }}>
            <SectionHeader title="Records" />
            <Card style={{ paddingVertical: Spacing.one }}>
              {cr.map((r, i) => (
                <TouchableOpacity key={r.id} onPress={() => go(`/record/${r.id}`)} activeOpacity={0.6} style={{ flexDirection: "row", alignItems: "center", paddingVertical: Spacing.three - 4, borderBottomWidth: i === cr.length - 1 ? 0 : 1, borderBottomColor: theme.line }}>
                  <Ionicons name={recordKindIcon[r.kind]} size={19} color={theme.text} />
                  <View style={{ flex: 1, marginLeft: Spacing.three - 4 }}>
                    <ThemedText type="smallBold" numberOfLines={1}>{r.title}</ThemedText>
                    <ThemedText type="caption" themeColor="textSecondary">{r.kind} · {shortDate(r.ts)}</ThemedText>
                  </View>
                </TouchableOpacity>
              ))}
            </Card>
          </View>
        )}
      </View>
    </Container>
  );
}
