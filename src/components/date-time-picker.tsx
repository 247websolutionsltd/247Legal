import { Fonts, Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { startOfDay } from "@/lib/format";
import { useMemo } from "react";
import { ScrollView, TouchableOpacity, View } from "react-native";
import { ThemedText } from "./themed-text";

const DAY = 86_400_000;
const TIMES = Array.from({ length: 27 }, (_, i) => {
  const mins = 7 * 60 + i * 30; // 07:00 to 20:00
  return `${String(Math.floor(mins / 60)).padStart(2, "0")}:${mins % 60 === 0 ? "00" : "30"}`;
});

const compose = (dayStart: number, time: string) => {
  const [h, m] = time.split(":").map(Number);
  const d = new Date(dayStart);
  d.setHours(h, m, 0, 0);
  return d.getTime();
};

/**
 * Dependency-free date + time chooser: a strip of the next `days` days and a strip of half-hour
 * times. `value` is a timestamp (or null); `onChange` receives the new timestamp.
 */
export default function DateTimePicker({ value, onChange, days = 45, weekdaysOnly = false }: { value: number | null; onChange: (ts: number) => void; days?: number; weekdaysOnly?: boolean }) {
  const theme = useTheme();
  const list = useMemo(() => {
    const start = startOfDay(Date.now());
    return Array.from({ length: days }, (_, i) => start + i * DAY).filter((d) => !weekdaysOnly || ![0, 6].includes(new Date(d).getDay()));
  }, [days, weekdaysOnly]);

  const selDay = value ? startOfDay(value) : null;
  const selTime = value ? `${String(new Date(value).getHours()).padStart(2, "0")}:${String(new Date(value).getMinutes()).padStart(2, "0")}` : null;

  const pickDay = (d: number) => onChange(compose(d, selTime ?? "09:00"));
  const pickTime = (t: string) => onChange(compose(selDay ?? list[0], t));

  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.two }}>
        {list.map((d) => {
          const on = d === selDay;
          const dt = new Date(d);
          return (
            <TouchableOpacity
              key={d}
              onPress={() => pickDay(d)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              accessibilityLabel={dt.toDateString()}
              style={{ width: 58, paddingVertical: Spacing.three - 4, alignItems: "center", borderRadius: Radius.sm, borderWidth: 1, borderColor: on ? theme.cta : theme.line, backgroundColor: on ? theme.cta : "transparent" }}
            >
              <ThemedText type="label" style={{ color: on ? theme.ctaText : theme.textSecondary, fontSize: 9 }}>
                {dt.toLocaleDateString("en-GB", { weekday: "short" })}
              </ThemedText>
              <ThemedText style={{ color: on ? theme.ctaText : theme.text, fontFamily: Fonts.serif, fontSize: 22, fontWeight: "700", lineHeight: 28 }}>{dt.getDate()}</ThemedText>
              <ThemedText type="label" style={{ color: on ? theme.ctaText : theme.textSecondary, fontSize: 9 }}>
                {dt.toLocaleDateString("en-GB", { month: "short" })}
              </ThemedText>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.two, marginTop: Spacing.two + 2 }}>
        {TIMES.map((t) => {
          const on = t === selTime;
          return (
            <TouchableOpacity
              key={t}
              onPress={() => pickTime(t)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              style={{ paddingHorizontal: 14, height: 38, justifyContent: "center", borderRadius: Radius.sm, borderWidth: 1, borderColor: on ? theme.cta : theme.line, backgroundColor: on ? theme.cta : "transparent" }}
            >
              <ThemedText type="smallBold" style={{ color: on ? theme.ctaText : theme.text, fontSize: 13 }}>
                {t}
              </ThemedText>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}
