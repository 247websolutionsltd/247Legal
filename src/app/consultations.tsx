import Avatar from "@/components/avatar";
import Button from "@/components/button";
import Container from "@/components/custom-container";
import Header from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { Badge, Card, Chip, EmptyState } from "@/components/ui";
import { Spacing } from "@/constants/theme";
import { useLegal } from "@/context/LegalContext";
import { getLawyer, modeMeta } from "@/data/legal";
import { useTheme } from "@/hooks/use-theme";
import { dayLabel, timeLabel } from "@/lib/format";
import { go } from "@/lib/nav";
import { useState } from "react";
import { View } from "react-native";

export default function Consultations() {
  const theme = useTheme();
  const { consultations, upcoming } = useLegal();
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const past = consultations.filter((c) => !upcoming.includes(c)).sort((a, b) => b.ts - a.ts);
  const list = tab === "upcoming" ? upcoming : past;

  return (
    <Container edges={["top", "bottom"]}>
      <Header title="Consultations" />
      <View style={{ paddingHorizontal: Spacing.three }}>
        <View style={{ flexDirection: "row", gap: Spacing.two, marginBottom: Spacing.three }}>
          <Chip label={`Upcoming (${upcoming.length})`} selected={tab === "upcoming"} onPress={() => setTab("upcoming")} />
          <Chip label={`Past (${past.length})`} selected={tab === "past"} onPress={() => setTab("past")} />
        </View>
        {list.length === 0 ? (
          <EmptyState icon="calendar-outline" title={tab === "upcoming" ? "No upcoming consultations" : "No past consultations"} text="Book a session with a verified lawyer to get started.">
            <Button small title="Find a lawyer" onPress={() => go("/(tabs)/lawyers")} />
          </EmptyState>
        ) : (
          <View style={{ gap: Spacing.three - 4 }}>
            {list.map((c) => {
              const l = getLawyer(c.lawyerId);
              if (!l) return null;
              return (
                <Card key={c.id} onPress={() => go(`/consultation/${c.id}`)} style={{ flexDirection: "row", alignItems: "center" }}>
                  <Avatar name={l.name} size={48} solid />
                  <View style={{ flex: 1, marginLeft: Spacing.three }}>
                    <ThemedText type="smallBold" numberOfLines={1}>
                      {l.name}
                    </ThemedText>
                    <ThemedText type="caption" themeColor="textSecondary" style={{ marginTop: 2 }}>
                      {dayLabel(c.ts)} · {timeLabel(c.ts)} · {modeMeta[c.mode].label}
                    </ThemedText>
                  </View>
                  <Badge label={c.status} filled={c.status === "upcoming"} muted={c.status !== "upcoming"} />
                </Card>
              );
            })}
          </View>
        )}
      </View>
    </Container>
  );
}
