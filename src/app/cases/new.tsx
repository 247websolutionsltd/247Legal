import Button from "@/components/button";
import Container from "@/components/custom-container";
import Input from "@/components/custom-input";
import Header from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { Chip, SectionHeader } from "@/components/ui";
import { Radius, Spacing } from "@/constants/theme";
import { useLegal } from "@/context/LegalContext";
import { areaMeta, areaOrder, lawyers, PracticeArea } from "@/data/legal";
import { useTheme } from "@/hooks/use-theme";
import { goReplace } from "@/lib/nav";
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { ScrollView, TouchableOpacity, View } from "react-native";

export default function NewCase() {
  const theme = useTheme();
  const { openCase } = useLegal();
  const [title, setTitle] = useState("");
  const [area, setArea] = useState<PracticeArea>("property");
  const [summary, setSummary] = useState("");
  const [lawyerId, setLawyerId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const matches = useMemo(() => lawyers.filter((l) => l.areas.includes(area)).sort((a, b) => b.rating - a.rating), [area]);
  const chosen = lawyerId && matches.some((l) => l.id === lawyerId) ? lawyerId : matches[0]?.id;

  const submit = () => {
    if (title.trim().length < 4) return setError("Give your case a short title.");
    if (summary.trim().length < 20) return setError("Describe what happened in a couple of sentences.");
    if (!chosen) return setError("Choose a lawyer to handle your case.");
    setError(null);
    const c = openCase({ title, area, summary, lawyerId: chosen });
    goReplace(`/cases/${c.id}`);
  };

  return (
    <Container edges={["top", "bottom"]}>
      <Header title="Open a case" />
      <View style={{ paddingHorizontal: Spacing.three }}>
        <ThemedText themeColor="textSecondary" style={{ lineHeight: 23 }}>
          Tell us what's going on. A lawyer will review it and respond within one working day. This is confidential.
        </ThemedText>

        <Input label="Case title" placeholder="e.g. Landlord refuses to return deposit" value={title} onChangeText={setTitle} />

        <View style={{ marginTop: Spacing.three }}>
          <SectionHeader title="Type of matter" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.two }}>
            {areaOrder.map((a) => (
              <Chip key={a} label={areaMeta[a].short} icon={areaMeta[a].icon} selected={area === a} onPress={() => setArea(a)} />
            ))}
          </ScrollView>
        </View>

        <Input desc label="What happened?" placeholder="Dates, people involved, what you want to achieve." value={summary} onChangeText={setSummary} error={error} />

        <View style={{ marginTop: Spacing.three }}>
          <SectionHeader title="Suggested lawyers" />
          <View style={{ gap: Spacing.two }}>
            {matches.map((l) => {
              const on = l.id === chosen;
              return (
                <TouchableOpacity
                  key={l.id}
                  onPress={() => setLawyerId(l.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  style={{ flexDirection: "row", alignItems: "center", padding: Spacing.three - 2, borderRadius: Radius.sm, borderWidth: on ? 2 : 1, borderColor: on ? theme.text : theme.line }}
                >
                  <View style={{ flex: 1 }}>
                    <ThemedText type="smallBold">{l.name}</ThemedText>
                    <ThemedText type="caption" themeColor="textSecondary">
                      {l.title} · {l.city} · ★ {l.rating.toFixed(1)}
                    </ThemedText>
                  </View>
                  <Ionicons name={on ? "radio-button-on" : "radio-button-off"} size={20} color={theme.text} />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <Button title="Open case" icon="arrow-forward" onPress={submit} style={{ marginTop: Spacing.four }} />
      </View>
    </Container>
  );
}
