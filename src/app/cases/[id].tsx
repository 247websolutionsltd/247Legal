import Avatar from "@/components/avatar";
import Button from "@/components/button";
import Container from "@/components/custom-container";
import Header from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { Badge, Card, RuledDecor, SectionHeader, SegmentBar } from "@/components/ui";
import { Radius, Spacing } from "@/constants/theme";
import { useLegal } from "@/context/LegalContext";
import { areaMeta, CASE_STAGES, docKindIcon, docStatusLabel, getLawyer } from "@/data/legal";
import { useTheme } from "@/hooks/use-theme";
import { fullDate, shortDate, timeAgo } from "@/lib/format";
import { go } from "@/lib/nav";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { TouchableOpacity, View } from "react-native";

export default function CaseDetail() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { cases, documents } = useLegal();
  const c = cases.find((x) => x.id === id);
  const lawyer = getLawyer(c?.lawyerId);

  if (!c) {
    return (
      <Container edges={["top", "bottom"]}>
        <Header title="Case" />
        <ThemedText themeColor="textSecondary" style={{ textAlign: "center", marginTop: Spacing.five }}>
          We couldn't find that case.
        </ThemedText>
      </Container>
    );
  }

  const docs = documents.filter((d) => d.caseId === c.id);
  const closed = c.status === "closed";

  return (
    <Container edges={["top", "bottom"]}>
      <Header title="Case" />
      <View style={{ paddingHorizontal: Spacing.three }}>
        {/* Cover */}
        <View style={{ backgroundColor: theme.hero, borderRadius: Radius.lg, padding: Spacing.four - 4, overflow: "hidden" }}>
          <RuledDecor glyph={false} />
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <ThemedText type="label" style={{ color: theme.heroMuted }}>
              {c.ref}
            </ThemedText>
            <Badge onHero filled label={closed ? "Closed" : "Active"} />
          </View>
          <ThemedText type="title" style={{ color: theme.heroText, marginTop: Spacing.three }}>
            {c.title}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.heroMuted, marginTop: Spacing.two }}>
            {areaMeta[c.area].label} · opened {shortDate(c.opened)}
          </ThemedText>
          <View style={{ marginTop: Spacing.four - 4 }}>
            <SegmentBar onHero done={closed ? CASE_STAGES.length : c.stage + 1} total={CASE_STAGES.length} />
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: Spacing.two }}>
              <ThemedText type="label" style={{ color: theme.heroText, fontSize: 9.5 }}>
                Stage {closed ? CASE_STAGES.length : c.stage + 1} of {CASE_STAGES.length}
              </ThemedText>
              <ThemedText type="label" style={{ color: theme.heroText, fontSize: 9.5 }}>
                {closed ? "Resolved" : CASE_STAGES[c.stage]}
              </ThemedText>
            </View>
          </View>
        </View>

        {c.nextEvent && !closed && (
          <Card style={{ marginTop: Spacing.three, flexDirection: "row", alignItems: "center", borderColor: theme.text, borderWidth: 1.5 }}>
            <Ionicons name="calendar-outline" size={22} color={theme.text} />
            <View style={{ marginLeft: Spacing.three, flex: 1 }}>
              <ThemedText type="label" themeColor="textSecondary">
                Next date
              </ThemedText>
              <ThemedText type="smallBold" style={{ marginTop: 2 }}>
                {c.nextEvent.label}
              </ThemedText>
              <ThemedText type="caption" themeColor="textSecondary" style={{ marginTop: 1 }}>
                {fullDate(c.nextEvent.ts)}
              </ThemedText>
            </View>
          </Card>
        )}

        {lawyer && (
          <Card style={{ marginTop: Spacing.three, flexDirection: "row", alignItems: "center" }} onPress={() => go(`/lawyers/${lawyer.id}`)}>
            <Avatar name={lawyer.name} size={48} solid />
            <View style={{ flex: 1, marginLeft: Spacing.three }}>
              <ThemedText type="label" themeColor="textSecondary">
                Your lawyer
              </ThemedText>
              <ThemedText type="smallBold" style={{ marginTop: 2 }}>
                {lawyer.name}
              </ThemedText>
            </View>
            <TouchableOpacity onPress={() => go(`/messages/${lawyer.id}`)} hitSlop={10} accessibilityLabel="Message lawyer" style={{ width: 42, height: 42, borderWidth: 1, borderColor: theme.text, borderRadius: Radius.sm, alignItems: "center", justifyContent: "center" }}>
              <Ionicons name="chatbubble-outline" size={18} color={theme.text} />
            </TouchableOpacity>
          </Card>
        )}

        <View style={{ marginTop: Spacing.four }}>
          <SectionHeader title="Summary" />
          <ThemedText themeColor="textSecondary" style={{ lineHeight: 24 }}>
            {c.summary}
          </ThemedText>
        </View>

        {/* Progress */}
        <View style={{ marginTop: Spacing.four }}>
          <SectionHeader title="Progress" />
          {c.timeline.map((e, i) => (
            <View key={e.id} style={{ flexDirection: "row" }}>
              <View style={{ width: 22, alignItems: "center" }}>
                <View style={{ width: 11, height: 11, marginTop: 5, backgroundColor: i === 0 ? theme.text : theme.background, borderWidth: 2, borderColor: theme.text }} />
                {i < c.timeline.length - 1 && <View style={{ flex: 1, width: 1.5, backgroundColor: theme.text, marginVertical: 2 }} />}
              </View>
              <View style={{ flex: 1, paddingLeft: Spacing.two + 2, paddingBottom: Spacing.four - 4 }}>
                <ThemedText type="smallBold">{e.title}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary" style={{ marginTop: 2, lineHeight: 20 }}>
                  {e.desc}
                </ThemedText>
                <ThemedText type="label" themeColor="inkSoft" style={{ marginTop: 4, fontSize: 9.5 }}>
                  {timeAgo(e.ts)}
                </ThemedText>
              </View>
            </View>
          ))}
        </View>

        {/* Documents */}
        <View style={{ marginTop: Spacing.three }}>
          <SectionHeader title="Documents" action="Add" onAction={() => go(`/documents/upload?caseId=${c.id}`)} />
          {docs.length === 0 ? (
            <ThemedText type="small" themeColor="textSecondary">
              No documents attached to this case yet.
            </ThemedText>
          ) : (
            <Card style={{ paddingVertical: Spacing.one }}>
              {docs.map((d, i) => (
                <TouchableOpacity
                  key={d.id}
                  onPress={() => go(`/documents/${d.id}`)}
                  activeOpacity={0.6}
                  style={{ flexDirection: "row", alignItems: "center", paddingVertical: Spacing.three - 4, borderBottomWidth: i === docs.length - 1 ? 0 : 1, borderBottomColor: theme.line }}
                >
                  <Ionicons name={docKindIcon[d.kind]} size={20} color={theme.text} />
                  <ThemedText type="smallBold" numberOfLines={1} style={{ flex: 1, marginLeft: Spacing.three - 4 }}>
                    {d.name}
                  </ThemedText>
                  <Badge label={docStatusLabel[d.status]} filled={d.status === "needs-signature"} muted={d.status === "shared" || d.status === "draft"} />
                </TouchableOpacity>
              ))}
            </Card>
          )}
        </View>

        {lawyer && !closed && <Button title="Message your lawyer" icon="arrow-forward" onPress={() => go(`/messages/${lawyer.id}`)} style={{ marginTop: Spacing.four }} />}
      </View>
    </Container>
  );
}
