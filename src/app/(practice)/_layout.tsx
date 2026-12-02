import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type IconName = keyof typeof Ionicons.glyphMap;

const TAB_META: Record<string, { label: string; icon: IconName; iconActive: IconName }> = {
  dashboard: { label: "Today", icon: "today-outline", iconActive: "today" },
  matters: { label: "Matters", icon: "briefcase-outline", iconActive: "briefcase" },
  clients: { label: "Clients", icon: "people-outline", iconActive: "people" },
  calendar: { label: "Calendar", icon: "calendar-outline", iconActive: "calendar" },
  records: { label: "Records", icon: "folder-open-outline", iconActive: "folder-open" },
};
const ORDER = ["dashboard", "matters", "clients", "calendar", "records"];

/** Same flat bar as the client app so both workspaces feel like one product. */
function PracticeTabBar({ state, navigation }: any) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const routes = ORDER.map((n) => state.routes.find((r: any) => r.name === n)).filter(Boolean);
  const focusedName = state.routes[state.index]?.name;
  return (
    <View style={[styles.bar, { backgroundColor: theme.background, borderTopColor: theme.line, paddingBottom: Math.max(insets.bottom, 8) }]}>
      {routes.map((route: any) => {
        const meta = TAB_META[route.name];
        const focused = focusedName === route.name;
        const color = focused ? theme.text : theme.inkSoft;
        return (
          <Pressable key={route.key} onPress={() => navigation.navigate(route.name)} style={styles.tab} accessibilityRole="button" accessibilityLabel={meta.label} accessibilityState={{ selected: focused }}>
            <View style={[styles.indicator, { backgroundColor: focused ? theme.text : "transparent" }]} />
            <Ionicons name={focused ? meta.iconActive : meta.icon} size={21} color={color} />
            <Text style={[styles.label, { color, fontWeight: focused ? "700" : "500" }]}>{meta.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function PracticeLayout() {
  return (
    <Tabs tabBar={(p) => <PracticeTabBar {...p} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="dashboard" options={{ title: "Today" }} />
      <Tabs.Screen name="matters" options={{ title: "Matters" }} />
      <Tabs.Screen name="clients" options={{ title: "Clients" }} />
      <Tabs.Screen name="calendar" options={{ title: "Calendar" }} />
      <Tabs.Screen name="records" options={{ title: "Records" }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", borderTopWidth: 1 },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 10, paddingBottom: 4, gap: 3 },
  indicator: { position: "absolute", top: -1, left: 12, right: 12, height: 3 },
  label: { fontSize: 9, fontFamily: Fonts.mono, letterSpacing: 0.6, textTransform: "uppercase" },
});
