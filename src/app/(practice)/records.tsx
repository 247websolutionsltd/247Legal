import Button from "@/components/button";
import Container from "@/components/custom-container";
import { ThemedText } from "@/components/themed-text";
import { Badge, Chip, EmptyState } from "@/components/ui";
import { Radius, Spacing, TabBarSpace } from "@/constants/theme";
import { usePractice } from "@/context/PracticeContext";
import { RecordKind, recordKindIcon, recordKinds } from "@/data/practice";
import { useTheme } from "@/hooks/use-theme";
import { shortDate } from "@/lib/format";
import { go } from "@/lib/nav";
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { ScrollView, TextInput, TouchableOpacity, View } from "react-native";

export default function Records() {
  const theme = useTheme();
  const { records, matters, clients } = usePractice();
  const [kind, setKind] = useState<RecordKind | "all">("all");
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return records
      .filter((r) => kind === "all" || r.kind === kind)
      .filter((r) => !s || r.title.toLowerCase().includes(s) || r.summary.toLowerCase().includes(s))
      .sort((a, b) => b.ts - a.ts);
  }, [records, kind, q]);

  return (
    <Container edges={["top"]} style={{ paddingBottom: TabBarSpace }}>
      <View style={{ paddingHorizontal: Spacing.three, paddingTop: Spacing.three }}>
        <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }}>
          <View>
            <ThemedText type="label" themeColor="textSecondary">Legal records</ThemedText>
            <ThemedText type="title" style={{ marginTop: Spacing.one }}>Records</ThemedText>
          </View>
          <Button small center title="New" iconLeft="add" onPress={() => go("/record/new")} />
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", height: 48, marginTop: Spacing.three, borderBottomWidth: 1.5, borderBottomColor: theme.text }}>
          <Ionicons name="search-outline" size={18} color={theme.text} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search records"
            placeholderTextColor={theme.inkSoft}
            selectionColor={theme.text}
            accessibilityLabel="Search records"
            style={[{ flex: 1, marginLeft: Spacing.two + 2, color: theme.text, fontSize: 16, height: 46 }, { outlineStyle: "none" } as object]}
          />
        </View>
      </View>

      <View style={{ marginTop: Spacing.three }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: Spacing.three, gap: Spacing.two }}>
          <Chip label="All" selected={kind === "all"} onPress={() => setKind("all")} />
          {recordKinds.map((k) => (
            <Chip key={k} label={k} icon={recordKindIcon[k]} selected={kind === k} onPress={() => setKind(k)} />
          ))}
        </ScrollView>
      </View>

      <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.three }}>
        {list.length === 0 ? (
          <EmptyState icon="folder-open-outline" title="No records" text="Keep pleadings, judgments, correspondence and file notes organised by matter.">
            <Button small title="Add a record" onPress={() => go("/record/new")} />
          </EmptyState>
        ) : (
          <View style={{ borderTopWidth: 2, borderTopColor: theme.text }}>
            {list.map((r) => {
              const m = matters.find((x) => x.id === r.matterId);
              const c = clients.find((x) => x.id === r.clientId);
              return (
                <TouchableOpacity key={r.id} onPress={() => go(`/record/${r.id}`)} activeOpacity={0.6} style={{ flexDirection: "row", paddingVertical: Spacing.three - 2, borderBottomWidth: 1, borderBottomColor: theme.line }}>
                  <View style={{ width: 40, height: 48, borderWidth: 1, borderColor: theme.text, borderRadius: Radius.sm, alignItems: "center", justifyContent: "center" }}>
                    <Ionicons name={recordKindIcon[r.kind]} size={19} color={theme.text} />
                  </View>
                  <View style={{ flex: 1, marginLeft: Spacing.three }}>
                    <ThemedText type="smallBold" numberOfLines={1}>{r.title}</ThemedText>
                    <ThemedText type="caption" themeColor="textSecondary" numberOfLines={2} style={{ marginTop: 2, lineHeight: 17 }}>{r.summary}</ThemedText>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 }}>
                      <Badge label={r.kind} muted />
                      <ThemedText type="caption" themeColor="inkSoft" numberOfLines={1} style={{ flex: 1 }}>
                        {shortDate(r.ts)}
                        {m ? ` · ${m.ref}` : c ? ` · ${c.name}` : ""}
                      </ThemedText>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>
    </Container>
  );
}
