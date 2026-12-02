import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type IconName = keyof typeof Ionicons.glyphMap;

const TAB_META: Record<string, { label: string; icon: IconName; iconActive: IconName }> = {
  home: { label: "Home", icon: "grid-outline", iconActive: "grid" },
  lawyers: { label: "Lawyers", icon: "search-outline", iconActive: "search" },
  cases: { label: "Cases", icon: "briefcase-outline", iconActive: "briefcase" },
  documents: { label: "Docs", icon: "document-text-outline", iconActive: "document-text" },
  profile: { label: "You", icon: "person-outline", iconActive: "person" },
};

const ORDER = ["home", "lawyers", "cases", "documents", "profile"];

/** Flat, full-width tab bar: hairline on top, a heavy black rule above the active tab. */
function CustomTabBar({ state, navigation }: any) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const routes = ORDER.map((name) => state.routes.find((r: any) => r.name === name)).filter(Boolean);
  const focusedName = state.routes[state.index]?.name;

  return (
    <View style={[styles.bar, { backgroundColor: theme.background, borderTopColor: theme.line, paddingBottom: Math.max(insets.bottom, 8) }]}>
      {routes.map((route: any) => {
        const meta = TAB_META[route.name];
        const focused = focusedName === route.name;
        const color = focused ? theme.text : theme.inkSoft;
        return (
          <Pressable
            key={route.key}
            onPress={() => navigation.navigate(route.name)}
            style={styles.tab}
            accessibilityRole="button"
            accessibilityLabel={meta.label}
            accessibilityState={{ selected: focused }}
          >
            <View style={[styles.indicator, { backgroundColor: focused ? theme.text : "transparent" }]} />
            <Ionicons name={focused ? meta.iconActive : meta.icon} size={21} color={color} />
            <Text style={[styles.label, { color, fontWeight: focused ? "700" : "500" }]}>{meta.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <CustomTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="home" options={{ title: "Home" }} />
      <Tabs.Screen name="lawyers" options={{ title: "Lawyers" }} />
      <Tabs.Screen name="cases" options={{ title: "Cases" }} />
      <Tabs.Screen name="documents" options={{ title: "Documents" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    borderTopWidth: 1,
  },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 10, paddingBottom: 4, gap: 3 },
  indicator: { position: "absolute", top: -1, left: 14, right: 14, height: 3 },
  label: { fontSize: 9.5, fontFamily: Fonts.mono, letterSpacing: 0.8, textTransform: "uppercase" },
});
