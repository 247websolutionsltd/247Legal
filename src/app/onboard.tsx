import { Logo } from "@/components/brand";
import Button from "@/components/button";
import OnboardingItem from "@/components/onboard";
import Paginator from "@/components/paginator";
import { ThemedText } from "@/components/themed-text";
import { Colors, Spacing } from "@/constants/theme";
import { onboardingData } from "@/data/onboardData";
import { goReplace } from "@/lib/nav";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRef, useState } from "react";
import { FlatList, StatusBar, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Onboarding() {
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const listRef = useRef<FlatList<any> | null>(null);
  const last = index === onboardingData.length - 1;

  const onViewable = useRef(({ viewableItems }: any) => {
    const next = viewableItems[0]?.index;
    if (typeof next === "number") setIndex(next);
  }).current;
  const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const finish = async (target: string) => {
    setBusy(true);
    try {
      await AsyncStorage.setItem("onboarded", "true");
    } catch (e) {
      console.error(e);
    }
    setBusy(false);
    goReplace(target);
  };

  const next = () => (last ? finish("/auth/register") : listRef.current?.scrollToIndex({ index: index + 1 }));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.black }} edges={["top", "bottom"]}>
      <StatusBar barStyle="light-content" />
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: Spacing.four, paddingTop: Spacing.two }}>
        <Logo size={30} onDark />
        <TouchableOpacity onPress={() => finish("/auth/logIn")} hitSlop={12}>
          <ThemedText type="label" style={{ color: Colors.onBlackMuted, textDecorationLine: "underline" }}>
            Skip
          </ThemedText>
        </TouchableOpacity>
      </View>

      <FlatList
        ref={listRef}
        data={onboardingData}
        keyExtractor={(i) => i.id}
        renderItem={({ item, index: i }) => <OnboardingItem item={item} index={i} />}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewable}
        viewabilityConfig={viewConfig}
      />

      <View style={{ paddingHorizontal: Spacing.four, paddingBottom: Spacing.three }}>
        <View style={{ marginBottom: Spacing.three }}>
          <Paginator count={onboardingData.length} currentIndex={index} />
        </View>
        {/* Buttons here sit on permanent black, so they use fixed colours rather than the theme */}
        <TouchableOpacity
          onPress={next}
          disabled={busy}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel={last ? "Get started" : "Next"}
          style={{ height: 56, backgroundColor: Colors.white, borderRadius: 2, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20 }}
        >
          <ThemedText style={{ color: Colors.black, fontWeight: "700", fontSize: 15, letterSpacing: 0.3 }}>{last ? "Create your account" : "Continue"}</ThemedText>
          <ThemedText style={{ color: Colors.black, fontSize: 20, fontWeight: "700" }}>→</ThemedText>
        </TouchableOpacity>
        {last && (
          <TouchableOpacity onPress={() => finish("/auth/logIn")} style={{ alignItems: "center", paddingTop: Spacing.three }}>
            <ThemedText style={{ color: Colors.onBlackMuted, fontSize: 14 }}>
              Already have an account? <ThemedText style={{ color: Colors.white, fontWeight: "700", textDecorationLine: "underline", fontSize: 14 }}>Sign in</ThemedText>
            </ThemedText>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}
