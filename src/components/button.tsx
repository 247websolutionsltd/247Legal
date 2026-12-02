import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { Ionicons } from "@expo/vector-icons";
import { ComponentProps } from "react";
import { ActivityIndicator, StyleProp, StyleSheet, TouchableOpacity, View, ViewStyle } from "react-native";
import { ThemedText } from "./themed-text";

type IconName = ComponentProps<typeof Ionicons>["name"];
type Variant = "primary" | "secondary" | "inverse" | "ghostInverse" | "soft" | "danger";

type Props = {
  title: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  /** Trailing icon. Primary buttons default to an arrow unless `plain`. */
  icon?: IconName;
  iconLeft?: IconName;
  small?: boolean;
  /** Centre the label instead of the editorial "label left, arrow right" layout. */
  center?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Square, full-width buttons. The default layout puts the label on the left and an arrow on
 * the right (like a "sign here" line on a form); `center` or `small` centre the content.
 */
export default function Button({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  icon,
  iconLeft,
  small = false,
  center = false,
  style,
}: Props) {
  const theme = useTheme();

  const palette = {
    primary: { bg: theme.cta, fg: theme.ctaText, border: theme.cta },
    inverse: { bg: theme.heroText, fg: theme.hero, border: theme.heroText },
    ghostInverse: { bg: "transparent", fg: theme.heroText, border: theme.heroLine },
    soft: { bg: theme.accentSurface, fg: theme.accentText, border: theme.line },
    secondary: { bg: "transparent", fg: theme.text, border: theme.text },
    danger: { bg: "transparent", fg: theme.danger, border: theme.line },
  }[variant];

  const spread = !small && !center && !!icon;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={[
        styles.base,
        small && styles.small,
        { backgroundColor: palette.bg, borderColor: palette.border, opacity: disabled ? 0.4 : 1 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.fg} />
      ) : (
        <View style={[styles.row, spread && { justifyContent: "space-between", width: "100%" }]}>
          <View style={styles.row}>
            {iconLeft && <Ionicons name={iconLeft} size={small ? 16 : 19} color={palette.fg} style={{ marginRight: Spacing.two }} />}
            <ThemedText style={{ color: palette.fg, fontSize: small ? 13 : 15, fontWeight: "700", letterSpacing: 0.3 }}>{title}</ThemedText>
          </View>
          {icon && <Ionicons name={icon} size={small ? 16 : 20} color={palette.fg} style={spread ? undefined : { marginLeft: Spacing.two }} />}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 56,
    borderRadius: Radius.sm,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.three + 4,
  },
  small: { height: 42, paddingHorizontal: Spacing.three },
  row: { flexDirection: "row", alignItems: "center" },
});
