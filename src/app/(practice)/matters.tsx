import Button from "@/components/button";
import Container from "@/components/custom-container";
import { MatterCard } from "@/components/practice-bits";
import { ThemedText } from "@/components/themed-text";
import { Chip, EmptyState } from "@/components/ui";
import { Radius, Spacing, TabBarSpace } from "@/constants/theme";
import { usePractice } from "@/context/PracticeContext";
import { MatterStatus } from "@/data/practice";
import { useTheme } from "@/hooks/use-theme";
import { go } from "@/lib/nav";
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { ScrollView, TextInput, View } from "react-native";

export default function Matters() {
  const theme = useTheme();
  const { matters, clients } = usePractice();
  const [filter, setFilter] = useState<MatterStatus | "all">("active");
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return matters
      .filter((m) => filter === "all" || m.status === filter)
      .filter((m) => {
        if (!s) return true;
        const c = clients.find((x) => x.id === m.clientId);
        return m.title.toLowerCase().includes(s) || m.ref.toLowerCase().includes(s) || (m.suitNo ?? "").toLowerCase().includes(s) || (c?.name.toLowerCase().includes(s) ?? false);
      })
      .sort((a, b) => b.opened - a.opened);
  }, [matters, clients, filter, q]);
  const count = (s: MatterStatus) => matters.filter((m) => m.status === s).length;

  return (
    <Container edges={["top"]} style={{ paddingBottom: TabBarSpace }}>
      <View style={{ paddingHorizontal: Spacing.three, paddingTop: Spacing.three }}>
        <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }}>
          <View>
            <ThemedText type="label" themeColor="textSecondary">Case management</ThemedText>
            <ThemedText type="title" style={{ marginTop: Spacing.one }}>Matters</ThemedText>
          </View>
          <Button small center title="New" iconLeft="add" onPress={() => go("/matter/new")} />
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", height: 50, marginTop: Spacing.three, borderWidth: 1.5, borderColor: theme.text, borderRadius: Radius.sm, paddingHorizontal: Spacing.three }}>
          <Ionicons name="search-outline" size={18} color={theme.text} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Title, client, reference or suit no."
            placeholderTextColor={theme.inkSoft}
            selectionColor={theme.text}
            accessibilityLabel="Search matters"
            style={[{ flex: 1, marginLeft: Spacing.two + 2, color: theme.text, fontSize: 16, height: 48 }, { outlineStyle: "none" } as object]}
          />
        </View>
      </View>

      <View style={{ marginTop: Spacing.three }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: Spacing.three, gap: Spacing.two }}>
          <Chip label={`Active (${count("active")})`} selected={filter === "active"} onPress={() => setFilter("active")} />
          <Chip label={`Pending (${count("pending")})`} selected={filter === "pending"} onPress={() => setFilter("pending")} />
          <Chip label={`Closed (${count("closed")})`} selected={filter === "closed"} onPress={() => setFilter("closed")} />
          <Chip label="All" selected={filter === "all"} onPress={() => setFilter("all")} />
        </ScrollView>
      </View>

      <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.three, gap: Spacing.three - 4 }}>
        {list.length === 0 ? (
          <EmptyState icon="briefcase-outline" title="No matters found" text="Try another filter, or open a new matter.">
            <Button small title="New matter" onPress={() => go("/matter/new")} />
          </EmptyState>
        ) : (
          list.map((m) => <MatterCard key={m.id} matter={m} />)
        )}
      </View>
    </Container>
  );
}
