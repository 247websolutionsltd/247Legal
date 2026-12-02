import { Radius, Spacing } from "@/constants/theme";
import { usePractice } from "@/context/PracticeContext";
import { areaMeta, CASE_STAGES } from "@/data/legal";
import { Client, Hearing, hearingStatusLabel, Matter, matterStatusLabel, Reminder } from "@/data/practice";
import { useTheme } from "@/hooks/use-theme";
import { dateParts, shortDate, timeLabel } from "@/lib/format";
import { go } from "@/lib/nav";
import { Ionicons } from "@expo/vector-icons";
import { TouchableOpacity, View } from "react-native";
import Avatar from "./avatar";
import { ThemedText } from "./themed-text";
import { Badge, Card, SegmentBar } from "./ui";

/** Small date block: weekday, big day number, month. */
export function DateBlock({ ts, onHero = false }: { ts: number; onHero?: boolean }) {
  const theme = useTheme();
  const p = dateParts(ts);
  const fg = onHero ? theme.heroText : theme.text;
  const mu = onHero ? theme.heroMuted : theme.textSecondary;
  return (
    <View style={{ width: 52, alignItems: "center" }}>
      <ThemedText type="label" style={{ color: mu, fontSize: 9 }}>{p.weekday}</ThemedText>
      <ThemedText type="large" style={{ color: fg, fontSize: 28, lineHeight: 32 }}>{p.day}</ThemedText>
      <ThemedText type="label" style={{ color: mu, fontSize: 9 }}>{p.month}</ThemedText>
    </View>
  );
}

export function HearingRow({ hearing, last = false }: { hearing: Hearing; last?: boolean }) {
  const theme = useTheme();
  const { matters } = usePractice();
  const m = matters.find((x) => x.id === hearing.matterId);
  const past = hearing.status !== "scheduled";
  return (
    <TouchableOpacity
      onPress={() => go(`/hearing/${hearing.id}`)}
      activeOpacity={0.6}
      style={{ flexDirection: "row", alignItems: "center", paddingVertical: Spacing.three - 2, borderBottomWidth: last ? 0 : 1, borderBottomColor: theme.line, opacity: hearing.status === "cancelled" ? 0.5 : 1 }}
    >
      <DateBlock ts={hearing.ts} />
      <View style={{ width: 1, alignSelf: "stretch", backgroundColor: theme.line, marginHorizontal: Spacing.three - 4 }} />
      <View style={{ flex: 1 }}>
        <ThemedText type="smallBold" numberOfLines={1}>{m?.title ?? "Court appearance"}</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1} style={{ marginTop: 2 }}>
          {timeLabel(hearing.ts)} · {hearing.purpose}
        </ThemedText>
        <ThemedText type="caption" themeColor="inkSoft" numberOfLines={1} style={{ marginTop: 1 }}>{hearing.court}</ThemedText>
      </View>
      {past && <Badge label={hearingStatusLabel[hearing.status]} muted />}
    </TouchableOpacity>
  );
}

export function ReminderRow({ reminder, last = false }: { reminder: Reminder; last?: boolean }) {
  const theme = useTheme();
  const { toggleReminder, matters } = usePractice();
  const m = matters.find((x) => x.id === reminder.matterId);
  const overdue = !reminder.done && reminder.ts < Date.now();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", paddingVertical: Spacing.three - 4, borderBottomWidth: last ? 0 : 1, borderBottomColor: theme.line }}>
      <TouchableOpacity
        onPress={() => toggleReminder(reminder.id)}
        hitSlop={10}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: reminder.done }}
        accessibilityLabel={`Mark "${reminder.title}" ${reminder.done ? "not done" : "done"}`}
        style={{ width: 24, height: 24, borderWidth: 1.5, borderColor: theme.text, borderRadius: 2, alignItems: "center", justifyContent: "center", backgroundColor: reminder.done ? theme.cta : "transparent" }}
      >
        {reminder.done && <Ionicons name="checkmark" size={16} color={theme.ctaText} />}
      </TouchableOpacity>
      <View style={{ flex: 1, marginLeft: Spacing.three - 2 }}>
        <ThemedText type="smallBold" numberOfLines={2} style={{ textDecorationLine: reminder.done ? "line-through" : "none", opacity: reminder.done ? 0.5 : 1 }}>
          {reminder.title}
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1} style={{ marginTop: 2 }}>
          {overdue ? "Overdue · " : ""}
          {shortDate(reminder.ts)}, {timeLabel(reminder.ts)}
          {m ? ` · ${m.title}` : ""}
        </ThemedText>
      </View>
      {reminder.priority === "high" && !reminder.done && <Badge label="High" filled />}
    </View>
  );
}

export function MatterCard({ matter }: { matter: Matter }) {
  const theme = useTheme();
  const { clients, upcomingHearings } = usePractice();
  const client = clients.find((c) => c.id === matter.clientId);
  const next = upcomingHearings.find((h) => h.matterId === matter.id);
  const closed = matter.status === "closed";
  return (
    <Card onPress={() => go(`/matter/${matter.id}`)} style={{ padding: 0 }}>
      <View style={{ padding: Spacing.three }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <ThemedText type="label" themeColor="textSecondary">{matter.ref}</ThemedText>
          <Badge label={matterStatusLabel[matter.status]} filled={matter.status === "active"} muted={closed} />
        </View>
        <ThemedText type="big" style={{ marginTop: Spacing.two, fontSize: 19 }} numberOfLines={2}>{matter.title}</ThemedText>
        <View style={{ flexDirection: "row", alignItems: "center", marginTop: Spacing.two }}>
          <Ionicons name={areaMeta[matter.area].icon} size={14} color={theme.textSecondary} />
          <ThemedText type="caption" themeColor="textSecondary" style={{ marginLeft: 6, flex: 1 }} numberOfLines={1}>
            {areaMeta[matter.area].short}
            {client ? ` · ${client.name}` : ""}
          </ThemedText>
        </View>
        <View style={{ marginTop: Spacing.three }}>
          <SegmentBar done={closed ? CASE_STAGES.length : matter.stage + 1} total={CASE_STAGES.length} />
        </View>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: Spacing.three, paddingVertical: Spacing.two + 2, borderTopWidth: 1, borderTopColor: theme.line }}>
        <Ionicons name="calendar-outline" size={14} color={theme.text} />
        <ThemedText type="caption" style={{ marginLeft: 6, flex: 1, fontWeight: "600" }} numberOfLines={1}>
          {next ? `Next in court: ${shortDate(next.ts)}` : closed ? `Closed · ${CASE_STAGES[CASE_STAGES.length - 1]}` : `Stage: ${CASE_STAGES[matter.stage]}`}
        </ThemedText>
        <Ionicons name="arrow-forward" size={15} color={theme.text} />
      </View>
    </Card>
  );
}

export function ClientRow({ client, last = false }: { client: Client; last?: boolean }) {
  const theme = useTheme();
  const { matters } = usePractice();
  const n = matters.filter((m) => m.clientId === client.id && m.status !== "closed").length;
  return (
    <TouchableOpacity
      onPress={() => go(`/client/${client.id}`)}
      activeOpacity={0.6}
      style={{ flexDirection: "row", alignItems: "center", paddingVertical: Spacing.three - 2, borderBottomWidth: last ? 0 : 1, borderBottomColor: theme.line }}
    >
      <Avatar name={client.name} size={46} round={client.type === "individual" ? false : false} solid={client.type === "business"} />
      <View style={{ flex: 1, marginLeft: Spacing.three }}>
        <ThemedText type="smallBold" numberOfLines={1}>{client.name}</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1} style={{ marginTop: 2 }}>
          {client.type === "business" ? "Business" : "Individual"} · {client.phone}
        </ThemedText>
      </View>
      <View style={{ alignItems: "flex-end" }}>
        <ThemedText type="large" style={{ fontSize: 20, lineHeight: 24 }}>{n}</ThemedText>
        <ThemedText type="label" themeColor="textSecondary" style={{ fontSize: 8.5 }}>{n === 1 ? "matter" : "matters"}</ThemedText>
      </View>
    </TouchableOpacity>
  );
}

/** Bordered radius helper for screens that need a quick action tile. */
export const tileRadius = Radius.lg;
