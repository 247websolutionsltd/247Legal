import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { TouchableOpacity, View } from "react-native";
import { ThemedText } from "./themed-text";
import { IconBadge, IconName } from "./ui";

export default function NotificationCard({
  icon,
  title,
  desc,
  time,
  unread,
  onPress,
}: {
  icon: IconName;
  title: string;
  desc: string;
  time: string;
  unread?: boolean;
  onPress?: () => void;
}) {
  const theme = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      style={{
        flexDirection: "row",
        alignItems: "center",
        padding: Spacing.three,
        borderRadius: Radius.lg,
        backgroundColor: unread ? theme.accentSurface : theme.card,
        borderWidth: unread ? 1.5 : 1,
        borderColor: unread ? theme.text : theme.line,
        marginBottom: Spacing.two + 2,
      }}
    >
      <IconBadge icon={icon} size={44} solid={unread} />
      <View style={{ flex: 1, marginLeft: Spacing.three }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <ThemedText type="smallBold" style={{ flex: 1 }} numberOfLines={1}>
            {title}
          </ThemedText>
          <ThemedText type="caption" themeColor="textSecondary" style={{ marginLeft: Spacing.two }}>
            {time}
          </ThemedText>
        </View>
        <ThemedText type="small" themeColor="textSecondary" numberOfLines={2} style={{ marginTop: 2 }}>
          {desc}
        </ThemedText>
      </View>
    </TouchableOpacity>
  );
}
