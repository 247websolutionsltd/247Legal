import Button from "@/components/button";
import Container from "@/components/custom-container";
import { Logo } from "@/components/brand";
import { RoundButton } from "@/components/header";
import { DateBlock, HearingRow, MatterCard, ReminderRow } from "@/components/practice-bits";
import { ThemedText } from "@/components/themed-text";
import { areaMeta } from "@/data/legal";
import { Badge, Card, Disclaimer, EmptyState, RuledDecor, SectionHeader } from "@/components/ui";
import { Brand } from "@/constants/brand";
import { Radius, Spacing, TabBarSpace } from "@/constants/theme";
import { useAuth } from "@/context/PageContext";
import { usePractice } from "@/context/PracticeContext";
import { useTheme } from "@/hooks/use-theme";
import { greeting, startOfDay, timeAgo, timeLabel } from "@/lib/format";
import { go } from "@/lib/nav";
import { Ionicons } from "@expo/vector-icons";
import { TouchableOpacity, View } from "react-native";

const quick = [
  { label: "New\nmatter", icon: "add-circle-outline", route: "/matter/new" },
  { label: "Add\nclient", icon: "person-add-outline", route: "/client/new" },
  { label: "Court\ndate", icon: "business-outline", route: "/hearing/new" },
  { label: "Set\nreminder", icon: "alarm-outline", route: "/reminder/new" },
] as const;

const DAY = 86_400_000;

export default function Dashboard() {
  const theme = useTheme();
  const { owner } = useAuth();
  const { openMatters, clients, upcomingHearings, pendingReminders, newEnquiries, respondEnquiry } = usePractice();
  const first = owner.name.split(" ")[0] || "Counsel";
  const today0 = startOfDay(Date.now());
  const todays = upcomingHearings.filter((h) => h.ts >= today0 && h.ts < today0 + DAY);
  const todaysReminders = pendingReminders.filter((r) => r.ts < today0 + DAY);
  const weekHearings = upcomingHearings.filter((h) => h.ts < today0 + 7 * DAY).length;
  const overdue = pendingReminders.filter((r) => r.ts < Date.now()).length;
  const dateLabel = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  return (
    <Container edges={["top"]} style={{ paddingBottom: TabBarSpace }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: Spacing.three, paddingTop: Spacing.two, paddingBottom: Spacing.three }}>
        <Logo size={34} />
        <View style={{ flexDirection: "row", gap: Spacing.two, alignItems: "center" }}>
          <Badge label="Practice" filled />
          <RoundButton icon="person-outline" label="Profile" onPress={() => go("/me")} />
        </View>
      </View>
      <View style={{ height: 3, backgroundColor: theme.text, marginHorizontal: Spacing.three }} />
      <View style={{ height: 1, backgroundColor: theme.text, marginHorizontal: Spacing.three, marginTop: 2 }} />

      <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.four }}>
        <ThemedText type="label" themeColor="textSecondary">{dateLabel}</ThemedText>
        <ThemedText type="display" style={{ marginTop: Spacing.two }}>
          {greeting()},{"\n"}
          Barr. {first}.
        </ThemedText>
      </View>

      {/* Today's agenda */}
      <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.four }}>
        <View style={{ backgroundColor: theme.hero, borderRadius: Radius.lg, padding: Spacing.four - 4, overflow: "hidden" }}>
          <RuledDecor glyph={false} />
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <ThemedText type="label" style={{ color: theme.heroMuted }}>Today in court</ThemedText>
            <Badge onHero filled label={`${todays.length} ${todays.length === 1 ? "appearance" : "appearances"}`} />
          </View>
          {todays.length === 0 ? (
            <ThemedText type="large" style={{ color: theme.heroText, marginTop: Spacing.three }}>No court dates today.</ThemedText>
          ) : (
            todays.map((h) => (
              <TouchableOpacity key={h.id} onPress={() => go(`/hearing/${h.id}`)} activeOpacity={0.7} style={{ flexDirection: "row", alignItems: "center", marginTop: Spacing.three }}>
                <View style={{ width: 84, paddingRight: Spacing.two, borderRightWidth: 1, borderRightColor: theme.heroLine }}>
                  <ThemedText type="big" numberOfLines={1} style={{ color: theme.heroText, fontSize: 18 }}>{timeLabel(h.ts)}</ThemedText>
                </View>
                <View style={{ flex: 1, marginLeft: Spacing.three }}>
                  <ThemedText type="smallBold" style={{ color: theme.heroText }} numberOfLines={1}>{h.purpose}</ThemedText>
                  <ThemedText type="caption" style={{ color: theme.heroMuted }} numberOfLines={1}>{h.court}</ThemedText>
                </View>
                <Ionicons name="arrow-forward" size={16} color={theme.heroText} />
              </TouchableOpacity>
            ))
          )}
          <View style={{ marginTop: Spacing.three, paddingTop: Spacing.three - 2, borderTopWidth: 1, borderTopColor: theme.heroLine, flexDirection: "row", alignItems: "center" }}>
            <Ionicons name="alarm-outline" size={16} color={theme.heroText} />
            <ThemedText type="small" style={{ color: theme.heroText, marginLeft: 8, flex: 1 }}>
              {todaysReminders.length} {todaysReminders.length === 1 ? "reminder" : "reminders"} due today{overdue > 0 ? ` · ${overdue} overdue` : ""}
            </ThemedText>
          </View>
        </View>
      </View>

      {/* Stat strip */}
      <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.three }}>
        <View style={{ flexDirection: "row", borderWidth: 1, borderColor: theme.line, borderRadius: Radius.lg }}>
          {[
            { v: openMatters.length, l: "Open\nmatters", r: "/(practice)/matters" },
            { v: clients.length, l: "Clients", r: "/(practice)/clients" },
            { v: weekHearings, l: "Court dates\nthis week", r: "/(practice)/calendar" },
            { v: pendingReminders.length, l: "Open\nreminders", r: "/(practice)/calendar" },
          ].map((s, i) => (
            <TouchableOpacity key={s.l} onPress={() => go(s.r)} activeOpacity={0.6} style={{ flex: 1, paddingVertical: Spacing.three - 2, alignItems: "center", borderLeftWidth: i === 0 ? 0 : 1, borderLeftColor: theme.line }}>
              <ThemedText type="large" style={{ fontSize: 26, lineHeight: 30 }}>{s.v}</ThemedText>
              <ThemedText type="label" themeColor="textSecondary" style={{ textAlign: "center", fontSize: 8.5, lineHeight: 11, marginTop: 3 }}>{s.l}</ThemedText>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Quick actions */}
      <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.three }}>
        <View style={{ flexDirection: "row", gap: Spacing.two }}>
          {quick.map((a) => (
            <TouchableOpacity key={a.label} onPress={() => go(a.route)} activeOpacity={0.7} accessibilityLabel={a.label.replace("\n", " ")} style={{ flex: 1, alignItems: "center", paddingVertical: Spacing.three, backgroundColor: theme.cta, borderRadius: Radius.sm }}>
              <Ionicons name={a.icon} size={22} color={theme.ctaText} />
              <ThemedText type="label" style={{ color: theme.ctaText, marginTop: Spacing.two, textAlign: "center", fontSize: 9, lineHeight: 12 }}>{a.label}</ThemedText>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Enquiries */}
      {newEnquiries.length > 0 && (
        <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.five }}>
          <SectionHeader index="01" title="New enquiries" />
          <View style={{ gap: Spacing.three - 4 }}>
            {newEnquiries.map((q) => (
              <Card key={q.id}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <ThemedText type="smallBold">{q.name}</ThemedText>
                  <ThemedText type="caption" themeColor="textSecondary">{timeAgo(q.ts)}</ThemedText>
                </View>
                <View style={{ marginVertical: Spacing.two }}>
                  <Badge label={areaMeta[q.area].label} muted />
                </View>
                <ThemedText type="small" themeColor="textSecondary" style={{ lineHeight: 20 }}>{q.message}</ThemedText>
                <View style={{ flexDirection: "row", gap: Spacing.two, marginTop: Spacing.three }}>
                  <Button small center variant="secondary" title="Decline" onPress={() => respondEnquiry(q.id, false)} style={{ flex: 1 }} />
                  <Button small center title="Accept as client" onPress={() => respondEnquiry(q.id, true)} style={{ flex: 1.5 }} />
                </View>
              </Card>
            ))}
          </View>
        </View>
      )}

      {/* Court dates */}
      <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.five }}>
        <SectionHeader index={newEnquiries.length ? "02" : "01"} title="Upcoming court dates" action="Calendar" onAction={() => go("/(practice)/calendar")} />
        {upcomingHearings.length === 0 ? (
          <EmptyState icon="business-outline" title="No court dates" text="Schedule a court appearance and Docket will remind you before it.">
            <Button small title="Add court date" onPress={() => go("/hearing/new")} />
          </EmptyState>
        ) : (
          <Card style={{ paddingVertical: Spacing.one }}>
            {upcomingHearings.slice(0, 4).map((h, i, a) => (
              <HearingRow key={h.id} hearing={h} last={i === a.length - 1} />
            ))}
          </Card>
        )}
      </View>

      {/* Reminders */}
      <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.five }}>
        <SectionHeader index={newEnquiries.length ? "03" : "02"} title="Reminders" action="Add" onAction={() => go("/reminder/new")} />
        {pendingReminders.length === 0 ? (
          <ThemedText type="small" themeColor="textSecondary">You're all caught up.</ThemedText>
        ) : (
          <Card style={{ paddingVertical: Spacing.one }}>
            {pendingReminders.slice(0, 4).map((r, i, a) => (
              <ReminderRow key={r.id} reminder={r} last={i === a.length - 1} />
            ))}
          </Card>
        )}
      </View>

      {/* Matters */}
      <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.five }}>
        <SectionHeader index={newEnquiries.length ? "04" : "03"} title="Active matters" action="See all" onAction={() => go("/(practice)/matters")} />
        {openMatters.length === 0 ? (
          <EmptyState icon="briefcase-outline" title="No open matters" text="Open a matter to track its stages, court dates, records and client.">
            <Button small title="New matter" onPress={() => go("/matter/new")} />
          </EmptyState>
        ) : (
          <View style={{ gap: Spacing.three - 4 }}>
            {openMatters.slice(0, 3).map((m) => (
              <MatterCard key={m.id} matter={m} />
            ))}
          </View>
        )}
        <Disclaimer text={`${Brand.name} practice tools help you organise your work. Always verify court dates against the court's official cause list.`} />
      </View>
    </Container>
  );
}
