import Avatar from "@/components/avatar";
import Button from "@/components/button";
import Container from "@/components/custom-container";
import Input from "@/components/custom-input";
import Header from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { Card, DetailRow, SectionHeader } from "@/components/ui";
import { Fonts, Radius, Spacing } from "@/constants/theme";
import { useLegal } from "@/context/LegalContext";
import { ConsultMode, getLawyer, isSlotTaken, modeMeta, SLOTS } from "@/data/legal";
import { useTheme } from "@/hooks/use-theme";
import { fullDate, startOfDay } from "@/lib/format";
import { goReplace } from "@/lib/nav";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, TouchableOpacity, View } from "react-native";

const DAY = 86_400_000;
const slotTs = (dayStart: number, slot: string) => {
  const [h, m] = slot.split(":").map(Number);
  const d = new Date(dayStart);
  d.setHours(h, m, 0, 0);
  return d.getTime();
};

export default function Book() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { bookConsultation } = useLegal();
  const lawyer = getLawyer(id);

  const days = useMemo(() => {
    const start = startOfDay(Date.now());
    return Array.from({ length: 10 }, (_, i) => start + i * DAY).filter((d) => ![0, 6].includes(new Date(d).getDay()));
  }, []);

  const [day, setDay] = useState(() => days.find((d) => SLOTS.some((s) => slotTs(d, s) > Date.now() + 30 * 60_000)) ?? days[0]);
  const [slot, setSlot] = useState<string | null>(null);
  const [mode, setMode] = useState<ConsultMode>("video");
  const [topic, setTopic] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!lawyer) return null;

  const available = (s: string) => !isSlotTaken(lawyer.id, day, s) && slotTs(day, s) > Date.now() + 30 * 60_000;

  const confirm = () => {
    if (!slot) return setError("Choose a time for your consultation.");
    if (topic.trim().length < 10) return setError("Add a short note (at least a sentence) so your lawyer can prepare.");
    setError(null);
    const c = bookConsultation({ lawyerId: lawyer.id, ts: slotTs(day, slot), mode, topic });
    goReplace(`/book/success?cid=${c.id}`);
  };

  return (
    <Container edges={["top", "bottom"]}>
      <Header title="Book consultation" />
      <View style={{ paddingHorizontal: Spacing.three }}>
        <Card style={{ flexDirection: "row", alignItems: "center" }}>
          <Avatar name={lawyer.name} size={48} solid />
          <View style={{ marginLeft: Spacing.three, flex: 1 }}>
            <ThemedText type="big" style={{ fontSize: 18 }} numberOfLines={1}>
              {lawyer.name}
            </ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              {lawyer.title} · {lawyer.city}
            </ThemedText>
          </View>
        </Card>

        <View style={{ marginTop: Spacing.four }}>
          <SectionHeader index="01" title="Choose a day" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.two }}>
            {days.map((d) => {
              const on = d === day;
              const dt = new Date(d);
              return (
                <TouchableOpacity
                  key={d}
                  onPress={() => {
                    setDay(d);
                    setSlot(null);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  style={{ width: 64, paddingVertical: Spacing.three - 2, alignItems: "center", borderRadius: Radius.sm, borderWidth: 1, borderColor: on ? theme.cta : theme.line, backgroundColor: on ? theme.cta : "transparent" }}
                >
                  <ThemedText type="label" style={{ color: on ? theme.ctaText : theme.textSecondary, fontSize: 9.5 }}>
                    {dt.toLocaleDateString("en-GB", { weekday: "short" })}
                  </ThemedText>
                  <ThemedText style={{ color: on ? theme.ctaText : theme.text, fontFamily: Fonts.serif, fontSize: 24, fontWeight: "700", lineHeight: 30 }}>{dt.getDate()}</ThemedText>
                  <ThemedText type="label" style={{ color: on ? theme.ctaText : theme.textSecondary, fontSize: 9.5 }}>
                    {dt.toLocaleDateString("en-GB", { month: "short" })}
                  </ThemedText>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <View style={{ marginTop: Spacing.four }}>
          <SectionHeader index="02" title="Choose a time" />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: Spacing.two }}>
            {SLOTS.map((s) => {
              const ok = available(s);
              const on = slot === s;
              return (
                <TouchableOpacity
                  key={s}
                  disabled={!ok}
                  onPress={() => setSlot(s)}
                  accessibilityRole="button"
                  accessibilityLabel={`${s}${ok ? "" : ", unavailable"}`}
                  accessibilityState={{ selected: on, disabled: !ok }}
                  style={{ width: "31.5%", paddingVertical: 13, alignItems: "center", borderRadius: Radius.sm, borderWidth: 1, borderColor: on ? theme.cta : theme.line, backgroundColor: on ? theme.cta : "transparent", opacity: ok ? 1 : 0.4 }}
                >
                  <ThemedText type="smallBold" style={{ color: on ? theme.ctaText : theme.text, textDecorationLine: ok ? "none" : "line-through" }}>
                    {s}
                  </ThemedText>
                </TouchableOpacity>
              );
            })}
          </View>
          {SLOTS.every((s) => !available(s)) && (
            <ThemedText type="caption" themeColor="textSecondary" style={{ marginTop: Spacing.two }}>
              No open times that day. Try another date.
            </ThemedText>
          )}
        </View>

        <View style={{ marginTop: Spacing.four }}>
          <SectionHeader index="03" title="How would you like to meet?" />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: Spacing.two }}>
            {(Object.keys(modeMeta) as ConsultMode[]).map((m) => {
              const on = mode === m;
              return (
                <TouchableOpacity
                  key={m}
                  onPress={() => setMode(m)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  style={{ width: "48.5%", padding: Spacing.three - 2, borderRadius: Radius.sm, borderWidth: on ? 2 : 1, borderColor: on ? theme.text : theme.line }}
                >
                  <Ionicons name={modeMeta[m].icon} size={22} color={theme.text} />
                  <ThemedText type="smallBold" style={{ marginTop: Spacing.two }}>
                    {modeMeta[m].label}
                  </ThemedText>
                  <ThemedText type="caption" themeColor="textSecondary">
                    {modeMeta[m].hint}
                  </ThemedText>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={{ marginTop: Spacing.four }}>
          <SectionHeader index="04" title="What do you need help with?" />
          <Input desc placeholder="Briefly describe your situation. Your lawyer will read this before you speak." value={topic} onChangeText={setTopic} error={error} />
        </View>

        <Card alt style={{ marginTop: Spacing.three, paddingVertical: Spacing.one }}>
          <DetailRow label="When" value={slot ? fullDate(slotTs(day, slot)) : "Not selected"} />
          <DetailRow label="Length" value="30 minutes" />
          <DetailRow label="Fee" value={`₦${lawyer.fee.toLocaleString("en-NG")}`} bold last />
        </Card>
        <ThemedText type="caption" themeColor="textSecondary" style={{ marginTop: Spacing.two + 2, lineHeight: 17 }}>
          You won't be charged now. An invoice appears under Profile → Billing after the session. Free cancellation up to 2 hours before.
        </ThemedText>

        <Button title="Confirm booking" icon="arrow-forward" onPress={confirm} style={{ marginTop: Spacing.four }} />
      </View>
    </Container>
  );
}
