import { Fonts, Radius } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { initials } from "@/lib/format";
import { View } from "react-native";
import { ThemedText } from "./themed-text";

/** Monogram in a square frame. `solid` fills it with ink; `onHero` adapts it to inverted panels. */
export default function Avatar({
  name,
  size = 46,
  solid = false,
  onHero = false,
  round = false,
}: {
  name: string;
  size?: number;
  solid?: boolean;
  onHero?: boolean;
  round?: boolean;
}) {
  const theme = useTheme();
  const fg = onHero ? theme.heroText : solid ? theme.ctaText : theme.text;
  const bg = onHero ? "transparent" : solid ? theme.cta : theme.cardAlt;
  const border = onHero ? theme.heroLine : solid ? theme.cta : theme.line;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: round ? size / 2 : Radius.sm,
        backgroundColor: bg,
        borderWidth: 1,
        borderColor: border,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <ThemedText style={{ color: fg, fontFamily: Fonts.serif, fontWeight: "700", fontSize: size * 0.38, lineHeight: size * 0.5 }}>
        {initials(name)}
      </ThemedText>
    </View>
  );
}
