import Button from "@/components/button";
import Container from "@/components/custom-container";
import { HearingRow, ReminderRow } from "@/components/practice-bits";
import { ThemedText } from "@/components/themed-text";
import { Card, Chip, EmptyState } from "@/components/ui";
import { Fonts, Radius, Spacing, TabBarSpace } from "@/constants/theme";
import { usePractice } from "@/context/PracticeContext";
import { Hearing, Reminder } from "@/data/practice";
import { useTheme } from "@/hooks/use-theme";
import { dayLabel, startOfDay } from "@/lib/format";
import { go } from "@/lib/nav";
import { useMemo, useState } from "react";
import { TouchableOpacity, View } from "react-native";

const DAY = 86_400_000;
type Item = { kind: "hearing"; ts: number; h: Hearing } | { kind: "reminder"; ts: number; r: Reminder };

export default function Calendar() {
  const theme = useTheme();
  const { hearings, reminders } = usePractice();
  const [filter, setFilter] = useState<"upcoming" | "court" | "reminders" | "past">("upcoming");
  const [day, setDay] = useState<number | null>(null);
  const today = startOfDay(Date.now());

  const week = Array.from({ length: 7 }, (_, i) => today + i * DAY);
  const hasItem = (d: number) =>
    hearings.some((h) => h.status === "scheduled" && startOfDay(h.ts) === d) || reminders.some((r) => !r.done && startOfDay(r.ts) === d);

  const groups = useMemo(() => {
    const items: Item[] = [];
    const now = Date.now();
    const showH = filter !== "reminders";
    const showR = filter !== "court";
    if (filter === "past") {
      hearings.filter((h) => h.status !== "scheduled" || h.ts < now - 2 * 3_600_000).forEach((h) => items.push({ kind: "hearing", ts: h.ts, h }));
      reminders.filter((r) => r.done).forEach((r) => items.push({ kind: "reminder", ts: r.ts, r }));
      items.sort((a, b) => b.ts - a.ts);
    } else {
      if (showH) hearings.filter((h) => h.status === "scheduled" && h.ts > now - 2 * 3_600_000).forEach((h) => items.push({ kind: "hearing", ts: h.ts, h }));
      if (showR) reminders.filter((r) => !r.done).forEach((r) => items.push({ kind: "reminder", ts: r.ts, r }));
      items.sort((a, b) => a.ts - b.ts);
    }
    const filtered = day != null && filter !== "past" ? items.filter((i) => startOfDay(i.ts) === day) : items;
    const map = new Map<number, Item[]>();
    filtered.forEach((i) => {
      // overdue reminders collect under "Overdue"
      const k = filter !== "past" && i.kind === "reminder" && i.ts < now && startOfDay(i.ts) < today ? -1 : startOfDay(i.ts);
      map.set(k, [...(map.get(k) ?? []), i]);
    });
    return [...map.entries()];
  }, [hearings, reminders, filter, day, today]);

  return (
    <Container edges={["top"]} style={{ paddingBottom: TabBarSpace }}>
      <View style={{ paddingHorizontal: Spacing.three, paddingTop: Spacing.three }}>
        <ThemedText type="label" themeColor="textSecondary">Diary</ThemedText>
        <ThemedText type="title" style={{ marginTop: Spacing.one }}>Calendar</ThemedText>
        <View style={{ flexDirection: "row", gap: Spacing.two, marginTop: Spacing.three }}>
          <Button small center iconLeft="business-outline" title="Court date" onPress={() => go("/hearing/new")} style={{ flex: 1 }} />
          <Button small center variant="secondary" iconLeft="alarm-outline" title="Reminder" onPress={() => go("/reminder/new")} style={{ flex: 1 }} />
        </View>

        {/* Week strip */}
        <View style={{ flexDirection: "row", gap: 6, marginTop: Spacing.three }}>
          {week.map((d) => {
            const on = day === d;
            const dt = new Date(d);
            return (
              <TouchableOpacity
                key={d}
                onPress={() => setDay(on ? null : d)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={dt.toDateString()}
                style={{ flex: 1, alignItems: "center", paddingVertical: Spacing.two + 2, borderRadius: Radius.sm, borderWidth: 1, borderColor: on ? theme.cta : d === today ? theme.text : theme.line, backgroundColor: on ? theme.cta : "transparent" }}
              >
                <ThemedText type="label" style={{ color: on ? theme.ctaText : theme.textSecondary, fontSize: 8.5 }}>{dt.toLocaleDateString("en-GB", { weekday: "short" })}</ThemedText>
                <ThemedText style={{ color: on ? theme.ctaText : theme.text, fontFamily: Fonts.serif, fontSize: 19, fontWeight: "700", lineHeight: 25 }}>{dt.getDate()}</ThemedText>
                <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: hasItem(d) ? (on ? theme.ctaText : theme.text) : "transparent" }} />
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ flexDirection: "row", gap: Spacing.two, marginTop: Spacing.three, flexWrap: "wrap" }}>
          <Chip label="Upcoming" selected={filter === "upcoming"} onPress={() => setFilter("upcoming")} />
          <Chip label="Court" selected={filter === "court"} onPress={() => setFilter("court")} />
          <Chip label="Reminders" selected={filter === "reminders"} onPress={() => setFilter("reminders")} />
          <Chip label="Past" selected={filter === "past"} onPress={() => setFilter("past")} />
        </View>
      </View>

      <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.three }}>
        {groups.length === 0 ? (
          <EmptyState icon="calendar-outline" title={day != null ? "Nothing on this day" : "Nothing here"} text="Add a court date or reminder and it will show up in your diary." />
        ) : (
          groups.map(([k, items]) => (
            <View key={k} style={{ marginBottom: Spacing.four - 4 }}>
              <View style={{ borderTopWidth: 2, borderTopColor: theme.text, paddingTop: Spacing.two, marginBottom: Spacing.two }}>
                <ThemedText type="label">{k === -1 ? "Overdue" : ["Today", "Tomorrow", "Yesterday"].includes(dayLabel(k)) ? `${dayLabel(k)} · ${new Date(k).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}` : dayLabel(k)}</ThemedText>
              </View>
              <Card style={{ paddingVertical: Spacing.one }}>
                {items.map((i, idx) =>
                  i.kind === "hearing" ? (
                    <HearingRow key={i.h.id} hearing={i.h} last={idx === items.length - 1} />
                  ) : (
                    <ReminderRow key={i.r.id} reminder={i.r} last={idx === items.length - 1} />
                  ),
                )}
              </Card>
            </View>
          ))
        )}
      </View>
    </Container>
  );
}
