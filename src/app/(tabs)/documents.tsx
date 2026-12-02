import Button from "@/components/button";
import Container from "@/components/custom-container";
import { ThemedText } from "@/components/themed-text";
import { Badge, Chip, EmptyState } from "@/components/ui";
import { Radius, Spacing, TabBarSpace } from "@/constants/theme";
import { useLegal } from "@/context/LegalContext";
import { DocStatus, docKindIcon, docStatusLabel } from "@/data/legal";
import { useTheme } from "@/hooks/use-theme";
import { shortDate } from "@/lib/format";
import { go } from "@/lib/nav";
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { ScrollView, TextInput, TouchableOpacity, View } from "react-native";

const filters: { key: "all" | DocStatus; label: string }[] = [
  { key: "all", label: "All" },
  { key: "needs-signature", label: "To sign" },
  { key: "shared", label: "Shared" },
  { key: "signed", label: "Signed" },
  { key: "draft", label: "Drafts" },
];

export default function Documents() {
  const theme = useTheme();
  const { documents, cases } = useLegal();
  const [filter, setFilter] = useState<"all" | DocStatus>("all");
  const [q, setQ] = useState("");

  const list = useMemo(
    () =>
      documents
        .filter((d) => filter === "all" || d.status === filter)
        .filter((d) => !q.trim() || d.name.toLowerCase().includes(q.trim().toLowerCase()))
        .sort((a, b) => b.ts - a.ts),
    [documents, filter, q],
  );
  const toSign = documents.filter((d) => d.status === "needs-signature").length;

  return (
    <Container edges={["top"]} style={{ paddingBottom: TabBarSpace }}>
      <View style={{ paddingHorizontal: Spacing.three, paddingTop: Spacing.three }}>
        <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }}>
          <View>
            <ThemedText type="label" themeColor="textSecondary">
              Secure vault
            </ThemedText>
            <ThemedText type="title" style={{ marginTop: Spacing.one }}>
              Documents
            </ThemedText>
          </View>
          <Button small center title="Add" iconLeft="add" onPress={() => go("/documents/upload")} />
        </View>

        {toSign > 0 && (
          <TouchableOpacity
            onPress={() => setFilter("needs-signature")}
            activeOpacity={0.8}
            style={{ flexDirection: "row", alignItems: "center", marginTop: Spacing.three, padding: Spacing.three - 2, backgroundColor: theme.hero, borderRadius: Radius.sm }}
          >
            <Ionicons name="create-outline" size={20} color={theme.heroText} />
            <ThemedText type="smallBold" style={{ color: theme.heroText, flex: 1, marginLeft: Spacing.two + 2 }}>
              {toSign} {toSign === 1 ? "document needs" : "documents need"} your signature
            </ThemedText>
            <Ionicons name="arrow-forward" size={16} color={theme.heroText} />
          </TouchableOpacity>
        )}

        <View style={{ flexDirection: "row", alignItems: "center", height: 48, marginTop: Spacing.three, borderBottomWidth: 1.5, borderBottomColor: theme.text }}>
          <Ionicons name="search-outline" size={18} color={theme.text} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search documents"
            placeholderTextColor={theme.inkSoft}
            selectionColor={theme.text}
            accessibilityLabel="Search documents"
            style={[{ flex: 1, marginLeft: Spacing.two + 2, color: theme.text, fontSize: 16, height: 46 }, { outlineStyle: "none" } as object]}
          />
        </View>
      </View>

      <View style={{ marginTop: Spacing.three }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: Spacing.three, gap: Spacing.two }}>
          {filters.map((f) => (
            <Chip key={f.key} label={f.label} selected={filter === f.key} onPress={() => setFilter(f.key)} />
          ))}
        </ScrollView>
      </View>

      <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.three }}>
        {list.length === 0 ? (
          <EmptyState icon="document-text-outline" title="No documents here" text="Contracts, IDs, court filings and evidence you share with your lawyer are kept here, encrypted.">
            <Button small title="Add a document" onPress={() => go("/documents/upload")} />
          </EmptyState>
        ) : (
          <View style={{ borderTopWidth: 2, borderTopColor: theme.text }}>
            {list.map((d) => {
              const c = cases.find((x) => x.id === d.caseId);
              return (
                <TouchableOpacity
                  key={d.id}
                  onPress={() => go(`/documents/${d.id}`)}
                  activeOpacity={0.6}
                  style={{ flexDirection: "row", alignItems: "center", paddingVertical: Spacing.three - 2, borderBottomWidth: 1, borderBottomColor: theme.line }}
                >
                  <View style={{ width: 40, height: 48, borderWidth: 1, borderColor: theme.text, borderRadius: 2, alignItems: "center", justifyContent: "center" }}>
                    <Ionicons name={docKindIcon[d.kind]} size={19} color={theme.text} />
                  </View>
                  <View style={{ flex: 1, marginLeft: Spacing.three }}>
                    <ThemedText type="smallBold" numberOfLines={1}>
                      {d.name}
                    </ThemedText>
                    <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1} style={{ marginTop: 2 }}>
                      {d.kind} · {d.size} · {shortDate(d.ts)}
                    </ThemedText>
                    {c && (
                      <ThemedText type="caption" themeColor="inkSoft" numberOfLines={1} style={{ marginTop: 1 }}>
                        {c.title}
                      </ThemedText>
                    )}
                  </View>
                  <Badge label={docStatusLabel[d.status]} filled={d.status === "needs-signature"} muted={d.status === "draft" || d.status === "shared"} />
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>
    </Container>
  );
}
