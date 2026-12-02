import Avatar from "@/components/avatar";
import Button from "@/components/button";
import Container from "@/components/custom-container";
import Header from "@/components/header";
import { HearingRow, ReminderRow } from "@/components/practice-bits";
import { ThemedText } from "@/components/themed-text";
import { Badge, Card, Chip, DetailRow, RuledDecor, SectionHeader, SegmentBar } from "@/components/ui";
import { Radius, Spacing } from "@/constants/theme";
import { usePractice } from "@/context/PracticeContext";
import { areaMeta, CASE_STAGES } from "@/data/legal";
import { MatterStatus, matterStatusLabel, recordKindIcon } from "@/data/practice";
import { useTheme } from "@/hooks/use-theme";
import { formatMoney, shortDate } from "@/lib/format";
import { go, goWith } from "@/lib/nav";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { ScrollView, TouchableOpacity, View } from "react-native";

export default function MatterDetail() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { matters, clients, hearings, reminders, records, updateMatter } = usePractice();
  const m = matters.find((x) => x.id === id);
  const client = clients.find((c) => c.id === m?.clientId);

  if (!m) {
    return (
      <Container edges={["top", "bottom"]}>
        <Header title="Matter" />
        <ThemedText themeColor="textSecondary" style={{ textAlign: "center", marginTop: Spacing.five }}>We couldn't find that matter.</ThemedText>
      </Container>
    );
  }

  const closed = m.status === "closed";
  const mh = hearings.filter((h) => h.matterId === m.id).sort((a, b) => b.ts - a.ts);
  const mr = reminders.filter((r) => r.matterId === m.id && !r.done).sort((a, b) => a.ts - b.ts);
  const mrec = records.filter((r) => r.matterId === m.id).sort((a, b) => b.ts - a.ts);

  return (
    <Container edges={["top", "bottom"]}>
      <Header title="Matter" />
      <View style={{ paddingHorizontal: Spacing.three }}>
        <View style={{ backgroundColor: theme.hero, borderRadius: Radius.lg, padding: Spacing.four - 4, overflow: "hidden" }}>
          <RuledDecor glyph={false} />
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <ThemedText type="label" style={{ color: theme.heroMuted }}>{m.ref}</ThemedText>
            <Badge onHero filled label={matterStatusLabel[m.status]} />
          </View>
          <ThemedText type="title" style={{ color: theme.heroText, marginTop: Spacing.three }}>{m.title}</ThemedText>
          <ThemedText type="small" style={{ color: theme.heroMuted, marginTop: Spacing.two }}>
            {areaMeta[m.area].label} · opened {shortDate(m.opened)}
          </ThemedText>
          <View style={{ marginTop: Spacing.four - 4 }}>
            <SegmentBar onHero done={closed ? CASE_STAGES.length : m.stage + 1} total={CASE_STAGES.length} />
            <ThemedText type="label" style={{ color: theme.heroText, marginTop: Spacing.two, fontSize: 9.5 }}>
              Stage {closed ? CASE_STAGES.length : m.stage + 1} of {CASE_STAGES.length} · {closed ? "Resolved" : CASE_STAGES[m.stage]}
            </ThemedText>
          </View>
        </View>

        {/* Update */}
        <View style={{ marginTop: Spacing.four }}>
          <SectionHeader title="Update stage" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.two }}>
            {CASE_STAGES.map((s, i) => (
              <Chip key={s} label={`${i + 1}. ${s}`} selected={m.stage === i} onPress={() => updateMatter(m.id, { stage: i })} />
            ))}
          </ScrollView>
          <View style={{ flexDirection: "row", gap: Spacing.two, marginTop: Spacing.three }}>
            {(["active", "pending", "closed"] as MatterStatus[]).map((s) => (
              <Chip key={s} label={matterStatusLabel[s]} selected={m.status === s} onPress={() => updateMatter(m.id, { status: s, ...(s === "closed" ? { stage: CASE_STAGES.length - 1 } : {}) })} />
            ))}
          </View>
        </View>

        {client && (
          <Card style={{ marginTop: Spacing.four, flexDirection: "row", alignItems: "center" }} onPress={() => go(`/client/${client.id}`)}>
            <Avatar name={client.name} size={48} solid />
            <View style={{ flex: 1, marginLeft: Spacing.three }}>
              <ThemedText type="label" themeColor="textSecondary">Client</ThemedText>
              <ThemedText type="smallBold" style={{ marginTop: 2 }}>{client.name}</ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">{client.phone}</ThemedText>
            </View>
            <Ionicons name="arrow-forward" size={16} color={theme.text} />
          </Card>
        )}

        <Card style={{ marginTop: Spacing.three, paddingVertical: Spacing.one }}>
          <DetailRow label="Court" value={m.court ?? "Not filed"} />
          <DetailRow label="Suit no." value={m.suitNo ?? "None yet"} />
          <DetailRow label="Opposing" value={m.opposing ?? "None"} />
          <DetailRow label="Value" value={m.value ? formatMoney(m.value) : "Not set"} last />
        </Card>

        {m.notes ? (
          <View style={{ marginTop: Spacing.four }}>
            <SectionHeader title="Notes" />
            <ThemedText themeColor="textSecondary" style={{ lineHeight: 24 }}>{m.notes}</ThemedText>
          </View>
        ) : null}

        <View style={{ marginTop: Spacing.four }}>
          <SectionHeader title="Court dates" action="Add" onAction={() => goWith("/hearing/new", { matterId: m.id })} />
          {mh.length === 0 ? (
            <ThemedText type="small" themeColor="textSecondary">No court dates for this matter.</ThemedText>
          ) : (
            <Card style={{ paddingVertical: Spacing.one }}>
              {mh.map((h, i) => (
                <HearingRow key={h.id} hearing={h} last={i === mh.length - 1} />
              ))}
            </Card>
          )}
        </View>

        <View style={{ marginTop: Spacing.four }}>
          <SectionHeader title="Reminders" action="Add" onAction={() => goWith("/reminder/new", { matterId: m.id })} />
          {mr.length === 0 ? (
            <ThemedText type="small" themeColor="textSecondary">Nothing outstanding.</ThemedText>
          ) : (
            <Card style={{ paddingVertical: Spacing.one }}>
              {mr.map((r, i) => (
                <ReminderRow key={r.id} reminder={r} last={i === mr.length - 1} />
              ))}
            </Card>
          )}
        </View>

        <View style={{ marginTop: Spacing.four }}>
          <SectionHeader title="Records" action="Add" onAction={() => goWith("/record/new", { matterId: m.id })} />
          {mrec.length === 0 ? (
            <ThemedText type="small" themeColor="textSecondary">No records on file.</ThemedText>
          ) : (
            <Card style={{ paddingVertical: Spacing.one }}>
              {mrec.map((r, i) => (
                <TouchableOpacity key={r.id} onPress={() => go(`/record/${r.id}`)} activeOpacity={0.6} style={{ flexDirection: "row", alignItems: "center", paddingVertical: Spacing.three - 4, borderBottomWidth: i === mrec.length - 1 ? 0 : 1, borderBottomColor: theme.line }}>
                  <Ionicons name={recordKindIcon[r.kind]} size={19} color={theme.text} />
                  <View style={{ flex: 1, marginLeft: Spacing.three - 4 }}>
                    <ThemedText type="smallBold" numberOfLines={1}>{r.title}</ThemedText>
                    <ThemedText type="caption" themeColor="textSecondary">{r.kind} · {shortDate(r.ts)}</ThemedText>
                  </View>
                </TouchableOpacity>
              ))}
            </Card>
          )}
        </View>

        {client && <Button variant="secondary" title="Open client file" iconLeft="person-outline" center onPress={() => go(`/client/${client.id}`)} style={{ marginTop: Spacing.four }} />}
      </View>
    </Container>
  );
}
