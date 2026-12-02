import Button from "@/components/button";
import Container from "@/components/custom-container";
import { ThemedText } from "@/components/themed-text";
import { Badge, Card, Chip, EmptyState, SegmentBar } from "@/components/ui";
import { Spacing, TabBarSpace } from "@/constants/theme";
import { useLegal } from "@/context/LegalContext";
import { areaMeta, CASE_STAGES, getLawyer } from "@/data/legal";
import { useTheme } from "@/hooks/use-theme";
import { shortDate } from "@/lib/format";
import { go } from "@/lib/nav";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { TouchableOpacity, View } from "react-native";

export default function Cases() {
  const theme = useTheme();
  const { cases } = useLegal();
  const [filter, setFilter] = useState<"active" | "closed">("active");
  const list = cases.filter((c) => c.status === filter);

  return (
    <Container edges={["top"]} style={{ paddingBottom: TabBarSpace }}>
      <View style={{ paddingHorizontal: Spacing.three, paddingTop: Spacing.three }}>
        <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }}>
          <View>
            <ThemedText type="label" themeColor="textSecondary">
              Case tracker
            </ThemedText>
            <ThemedText type="title" style={{ marginTop: Spacing.one }}>
              Your cases
            </ThemedText>
          </View>
          <Button small center title="New" iconLeft="add" onPress={() => go("/cases/new")} />
        </View>

        <View style={{ flexDirection: "row", gap: Spacing.two, marginVertical: Spacing.three }}>
          <Chip label={`Active (${cases.filter((c) => c.status === "active").length})`} selected={filter === "active"} onPress={() => setFilter("active")} />
          <Chip label={`Closed (${cases.filter((c) => c.status === "closed").length})`} selected={filter === "closed"} onPress={() => setFilter("closed")} />
        </View>

        {list.length === 0 ? (
          <EmptyState
            icon="briefcase-outline"
            title={filter === "active" ? "No active cases" : "No closed cases"}
            text={filter === "active" ? "Open a case to share the details with a lawyer and follow every stage here." : "Finished matters will be archived here."}
          >
            {filter === "active" && <Button small title="Open a case" onPress={() => go("/cases/new")} />}
          </EmptyState>
        ) : (
          <View style={{ gap: Spacing.three - 4 }}>
            {list.map((c) => {
              const lw = getLawyer(c.lawyerId);
              return (
                <Card key={c.id} onPress={() => go(`/cases/${c.id}`)} style={{ padding: 0 }}>
                  <View style={{ padding: Spacing.three }}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                      <ThemedText type="label" themeColor="textSecondary">
                        {c.ref}
                      </ThemedText>
                      <Badge label={c.status === "closed" ? "Closed" : CASE_STAGES[c.stage]} filled={c.status === "active"} muted={c.status === "closed"} />
                    </View>
                    <ThemedText type="big" style={{ marginTop: Spacing.two, fontSize: 21 }} numberOfLines={2}>
                      {c.title}
                    </ThemedText>
                    <View style={{ flexDirection: "row", alignItems: "center", marginTop: Spacing.two }}>
                      <Ionicons name={areaMeta[c.area].icon} size={14} color={theme.textSecondary} />
                      <ThemedText type="caption" themeColor="textSecondary" style={{ marginLeft: 6 }}>
                        {areaMeta[c.area].label}
                        {lw ? ` · ${lw.name}` : ""}
                      </ThemedText>
                    </View>
                    <View style={{ marginTop: Spacing.three }}>
                      <SegmentBar done={c.status === "closed" ? CASE_STAGES.length : c.stage + 1} total={CASE_STAGES.length} />
                    </View>
                  </View>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", paddingHorizontal: Spacing.three, paddingVertical: Spacing.two + 2, borderTopWidth: 1, borderTopColor: theme.line }}>
                    <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1} style={{ flex: 1 }}>
                      {c.nextEvent ? `Next: ${shortDate(c.nextEvent.ts)}` : `Opened ${shortDate(c.opened)}`}
                    </ThemedText>
                    <Ionicons name="arrow-forward" size={15} color={theme.text} />
                  </View>
                </Card>
              );
            })}
          </View>
        )}
      </View>
    </Container>
  );
}
