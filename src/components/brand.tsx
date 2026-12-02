import { Brand } from "@/constants/brand";
import { Colors, Fonts, Radius } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { View } from "react-native";
import { ThemedText } from "./themed-text";

/** The "§" section sign in a square: the Docket mark. */
export function LogoMark({ size = 36, inverse = false }: { size?: number; inverse?: boolean }) {
  const theme = useTheme();
  const bg = inverse ? Colors.white : theme.hero;
  const fg = inverse ? Colors.black : theme.heroText;
  return (
    <View style={{ width: size, height: size, borderRadius: Radius.sm, backgroundColor: bg, alignItems: "center", justifyContent: "center" }}>
      <ThemedText style={{ color: fg, fontFamily: Fonts.serif, fontSize: size * 0.62, lineHeight: size * 0.8, fontWeight: "700" }}>§</ThemedText>
    </View>
  );
}

/**
 * Mark + serif wordmark. `onDark` is for surfaces that are always black (splash, onboarding);
 * otherwise the logo follows the theme.
 */
export function Logo({ size = 36, showName = true, onDark = false }: { size?: number; showName?: boolean; onDark?: boolean }) {
  const theme = useTheme();
  const ink = onDark ? Colors.white : theme.text;
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <LogoMark size={size} inverse={onDark} />
      {showName && (
        <ThemedText
          style={{
            marginLeft: size * 0.3,
            color: ink,
            fontFamily: Fonts.serif,
            fontSize: size * 0.66,
            lineHeight: size * 0.86,
            fontWeight: "700",
            letterSpacing: -0.5,
          }}
        >
          {Brand.name}
          <ThemedText style={{ color: ink, fontFamily: Fonts.serif, fontSize: size * 0.66, lineHeight: size * 0.86 }}>.</ThemedText>
        </ThemedText>
      )}
    </View>
  );
}
