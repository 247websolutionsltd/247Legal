import Container from "@/components/custom-container";
import LawyerCard from "@/components/lawyer-card";
import { ThemedText } from "@/components/themed-text";
import { Chip, EmptyState, Toggle } from "@/components/ui";
import { Radius, Spacing, TabBarSpace } from "@/constants/theme";
import { useLegal } from "@/context/LegalContext";
import { areaMeta, areaOrder, lawyers, PracticeArea } from "@/data/legal";
import { useTheme } from "@/hooks/use-theme";
import { go } from "@/lib/nav";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ScrollView, TextInput, TouchableOpacity, View } from "react-native";

type Sort = "rating" | "fee" | "experience";
const SORTS: { key: Sort; label: string }[] = [
  { key: "rating", label: "Top rated" },
  { key: "fee", label: "Lowest fee" },
  { key: "experience", label: "Most experienced" },
];

export default function Lawyers() {
  const theme = useTheme();
  const params = useLocalSearchParams<{ area?: string }>();
  const { saved, toggleSaved } = useLegal();
  const [query, setQuery] = useState("");
  const [area, setArea] = useState<PracticeArea | "all">("all");
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("rating");

  // Arriving from a practice-area tile on Home pre-selects that area.
  useEffect(() => {
    if (params.area && params.area in areaMeta) setArea(params.area as PracticeArea);
  }, [params.area]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return lawyers
      .filter((l) => (area === "all" ? true : l.areas.includes(area)))
      .filter((l) => (onlineOnly ? l.online : true))
      .filter(
        (l) =>
          !q ||
          l.name.toLowerCase().includes(q) ||
          l.city.toLowerCase().includes(q) ||
          l.title.toLowerCase().includes(q) ||
          l.areas.some((a) => areaMeta[a].label.toLowerCase().includes(q)),
      )
      .sort((a, b) => (sort === "fee" ? a.fee - b.fee : sort === "experience" ? b.years - a.years : b.rating - a.rating));
  }, [query, area, onlineOnly, sort]);

  return (
    <Container edges={["top"]} style={{ paddingBottom: TabBarSpace }}>
      <View style={{ paddingHorizontal: Spacing.three, paddingTop: Spacing.three }}>
        <ThemedText type="label" themeColor="textSecondary">
          Directory
        </ThemedText>
        <ThemedText type="title" style={{ marginTop: Spacing.one }}>
          Find a lawyer
        </ThemedText>

        <View style={{ flexDirection: "row", alignItems: "center", height: 52, marginTop: Spacing.three, borderWidth: 1.5, borderColor: theme.text, borderRadius: Radius.sm, paddingHorizontal: Spacing.three }}>
          <Ionicons name="search-outline" size={19} color={theme.text} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Name, city or practice area"
            placeholderTextColor={theme.inkSoft}
            selectionColor={theme.text}
            style={[{ flex: 1, marginLeft: Spacing.two + 2, color: theme.text, fontSize: 16, height: 50 }, { outlineStyle: "none" } as object]}
            accessibilityLabel="Search lawyers"
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery("")} hitSlop={10} accessibilityLabel="Clear search">
              <Ionicons name="close" size={18} color={theme.text} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={{ marginTop: Spacing.three }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: Spacing.three, gap: Spacing.two }}>
          <Chip label="All" selected={area === "all"} onPress={() => setArea("all")} />
          {areaOrder.map((a) => (
            <Chip key={a} label={areaMeta[a].short} icon={areaMeta[a].icon} selected={area === a} onPress={() => setArea(a)} />
          ))}
        </ScrollView>
      </View>

      <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.three }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: Spacing.two + 2, borderTopWidth: 1, borderBottomWidth: 1, borderColor: theme.line }}>
          <View>
            <ThemedText type="smallBold">Available now</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              Only lawyers online for an instant chat
            </ThemedText>
          </View>
          <Toggle value={onlineOnly} onValueChange={setOnlineOnly} label="Available now" />
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: Spacing.three, marginBottom: Spacing.three }}>
          <ThemedText type="label" themeColor="textSecondary">
            {results.length} {results.length === 1 ? "lawyer" : "lawyers"}
          </ThemedText>
          <View style={{ flexDirection: "row", gap: Spacing.three }}>
            {SORTS.map((s) => (
              <TouchableOpacity key={s.key} onPress={() => setSort(s.key)} hitSlop={6}>
                <ThemedText type="label" themeColor={sort === s.key ? "text" : "inkSoft"} style={{ fontSize: 9.5, textDecorationLine: sort === s.key ? "underline" : "none" }}>
                  {s.label}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {results.length === 0 ? (
          <EmptyState icon="search-outline" title="No lawyers match" text="Try a different practice area, or clear the filters to see everyone.">
            <TouchableOpacity
              onPress={() => {
                setQuery("");
                setArea("all");
                setOnlineOnly(false);
              }}
              style={{ alignItems: "center" }}
            >
              <ThemedText type="label" style={{ textDecorationLine: "underline" }}>
                Clear filters
              </ThemedText>
            </TouchableOpacity>
          </EmptyState>
        ) : (
          <View style={{ gap: Spacing.three - 4 }}>
            {results.map((l) => (
              <LawyerCard key={l.id} lawyer={l} saved={saved.includes(l.id)} onToggleSaved={() => toggleSaved(l.id)} onPress={() => go(`/lawyers/${l.id}`)} />
            ))}
          </View>
        )}
      </View>
    </Container>
  );
}
