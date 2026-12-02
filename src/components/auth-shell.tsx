import { Fonts, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StatusBar, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LogoMark } from "./brand";
import { RoundButton } from "./header";
import { ThemedText } from "./themed-text";
import { RuledDecor } from "./ui";

/**
 * Shared frame for every sign-in style screen: an inverted "cover page" with a ruled margin,
 * a mono eyebrow and a big serif headline, followed by a flat paper area holding the form.
 */
export default function AuthShell({
  eyebrow,
  title,
  subtitle,
  onBack,
  hero,
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  onBack?: () => void;
  hero?: boolean;
  children: ReactNode;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar barStyle={theme.hero === "#FFFFFF" ? "dark-content" : "light-content"} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          alwaysBounceVertical={false}
          overScrollMode="never"
        >
          <View
            style={{
              backgroundColor: theme.hero,
              paddingTop: insets.top + Spacing.three,
              paddingHorizontal: Spacing.four,
              paddingBottom: hero ? Spacing.five + 8 : Spacing.four + 8,
              overflow: "hidden",
            }}
          >
            <RuledDecor />
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 42 }}>
              {onBack ? <RoundButton icon="arrow-back" onHero onPress={onBack} label="Go back" /> : <LogoMark size={38} inverse={theme.hero !== "#FFFFFF"} />}
              <ThemedText type="label" style={{ color: theme.heroMuted }}>
                {eyebrow}
              </ThemedText>
            </View>
            <ThemedText
              type={hero ? "display" : "title"}
              style={{ color: theme.heroText, marginTop: hero ? Spacing.five + 8 : Spacing.four, fontFamily: Fonts.serif }}
            >
              {title}
            </ThemedText>
            {subtitle ? (
              <ThemedText style={{ color: theme.heroMuted, marginTop: Spacing.three, lineHeight: 23, maxWidth: 420 }}>{subtitle}</ThemedText>
            ) : null}
          </View>
          <View style={{ height: 3, backgroundColor: theme.text }} />

          <View
            style={{
              flexGrow: 1,
              paddingHorizontal: Spacing.four,
              paddingTop: Spacing.three,
              paddingBottom: insets.bottom + Spacing.four,
            }}
          >
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
