import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { ComponentProps, ReactNode } from "react";
import { TouchableOpacity, View } from "react-native";
import { ThemedText } from "./themed-text";

type IconName = ComponentProps<typeof Ionicons>["name"];

/** Square outlined icon button. `onHero` adapts it for inverted panels. */
export function RoundButton({
  icon,
  onPress,
  label,
  onHero = false,
  dot = false,
  size = 42,
}: {
  icon: IconName;
  onPress?: () => void;
  label?: string;
  onHero?: boolean;
  dot?: boolean;
  size?: number;
}) {
  const theme = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={label ?? icon}
      style={{
        width: size,
        height: size,
        borderRadius: Radius.sm,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "transparent",
        borderWidth: 1,
        borderColor: onHero ? theme.heroLine : theme.text,
      }}
    >
      <Ionicons name={icon} size={19} color={onHero ? theme.heroText : theme.text} />
      {dot && (
        <View
          style={{
            position: "absolute",
            top: 7,
            right: 7,
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: onHero ? theme.heroText : theme.text,
            borderWidth: 1.5,
            borderColor: onHero ? theme.hero : theme.background,
          }}
        />
      )}
    </TouchableOpacity>
  );
}

/** Standard screen header: back button, centred serif title, optional right slot, hairline below. */
export default function Header({
  title,
  right,
  back = true,
  onBack,
}: {
  title?: string;
  right?: ReactNode;
  back?: boolean;
  onBack?: () => void;
}) {
  const theme = useTheme();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: Spacing.three,
        paddingVertical: Spacing.two,
        minHeight: 60,
        borderBottomWidth: 1,
        borderBottomColor: theme.line,
        marginBottom: Spacing.three,
      }}
    >
      <View style={{ width: 64 }}>
        {back && <RoundButton icon="arrow-back" label="Go back" onPress={onBack ?? (() => router.back())} />}
      </View>
      <ThemedText type="big" numberOfLines={1} style={{ flex: 1, textAlign: "center", fontSize: 18 }}>
        {title}
      </ThemedText>
      <View style={{ width: 64, alignItems: "flex-end" }}>{right}</View>
    </View>
  );
}
