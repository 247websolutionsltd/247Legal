import Button from "@/components/button";
import Container from "@/components/custom-container";
import { ClientRow } from "@/components/practice-bits";
import { ThemedText } from "@/components/themed-text";
import { Chip, EmptyState } from "@/components/ui";
import { Spacing, TabBarSpace } from "@/constants/theme";
import { usePractice } from "@/context/PracticeContext";
import { useTheme } from "@/hooks/use-theme";
import { go } from "@/lib/nav";
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { TextInput, View } from "react-native";

export default function Clients() {
  const theme = useTheme();
  const { clients } = usePractice();
  const [q, setQ] = useState("");
  const [type, setType] = useState<"all" | "individual" | "business">("all");

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return clients
      .filter((c) => type === "all" || c.type === type)
      .filter((c) => !s || c.name.toLowerCase().includes(s) || c.email.toLowerCase().includes(s) || c.phone.includes(s))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [clients, q, type]);

  return (
    <Container edges={["top"]} style={{ paddingBottom: TabBarSpace }}>
      <View style={{ paddingHorizontal: Spacing.three, paddingTop: Spacing.three }}>
        <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }}>
          <View>
            <ThemedText type="label" themeColor="textSecondary">Client register</ThemedText>
            <ThemedText type="title" style={{ marginTop: Spacing.one }}>Clients</ThemedText>
          </View>
          <Button small center title="Add" iconLeft="add" onPress={() => go("/client/new")} />
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", height: 48, marginTop: Spacing.three, borderBottomWidth: 1.5, borderBottomColor: theme.text }}>
          <Ionicons name="search-outline" size={18} color={theme.text} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search by name, email or phone"
            placeholderTextColor={theme.inkSoft}
            selectionColor={theme.text}
            accessibilityLabel="Search clients"
            style={[{ flex: 1, marginLeft: Spacing.two + 2, color: theme.text, fontSize: 16, height: 46 }, { outlineStyle: "none" } as object]}
          />
        </View>
        <View style={{ flexDirection: "row", gap: Spacing.two, marginTop: Spacing.three }}>
          <Chip label="All" selected={type === "all"} onPress={() => setType("all")} />
          <Chip label="Individuals" selected={type === "individual"} onPress={() => setType("individual")} />
          <Chip label="Businesses" selected={type === "business"} onPress={() => setType("business")} />
        </View>
      </View>

      <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.three }}>
        {list.length === 0 ? (
          <EmptyState icon="people-outline" title="No clients yet" text="Add clients to link them to matters, records and court dates.">
            <Button small title="Add a client" onPress={() => go("/client/new")} />
          </EmptyState>
        ) : (
          <View style={{ borderTopWidth: 2, borderTopColor: theme.text }}>
            {list.map((c, i) => (
              <ClientRow key={c.id} client={c} last={i === list.length - 1} />
            ))}
          </View>
        )}
      </View>
    </Container>
  );
}
