import { Radius, Spacing } from "@/constants/theme";
import { areaMeta, Lawyer } from "@/data/legal";
import { useTheme } from "@/hooks/use-theme";
import { formatMoney } from "@/lib/format";
import { Ionicons } from "@expo/vector-icons";
import { TouchableOpacity, View } from "react-native";
import Avatar from "./avatar";
import { ThemedText } from "./themed-text";
import { Badge } from "./ui";

/** Directory entry: monogram, name and role, practice-area tags, rating and fee on a ruled footer. */
export default function LawyerCard({
  lawyer,
  onPress,
  saved,
  onToggleSaved,
}: {
  lawyer: Lawyer;
  onPress: () => void;
  saved?: boolean;
  onToggleSaved?: () => void;
}) {
  const theme = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      style={{ borderWidth: 1, borderColor: theme.line, borderRadius: Radius.lg, backgroundColor: theme.card }}
    >
      <View style={{ flexDirection: "row", padding: Spacing.three }}>
        <Avatar name={lawyer.name} size={58} solid />
        <View style={{ flex: 1, marginLeft: Spacing.three }}>
          <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" }}>
            <View style={{ flex: 1 }}>
              <ThemedText type="big" numberOfLines={1}>
                {lawyer.name}
              </ThemedText>
              <ThemedText type="caption" themeColor="textSecondary" style={{ marginTop: 2 }} numberOfLines={1}>
                {lawyer.title} · {lawyer.city}
              </ThemedText>
            </View>
            {onToggleSaved && (
              <TouchableOpacity onPress={onToggleSaved} hitSlop={10} accessibilityLabel={saved ? "Remove from saved" : "Save lawyer"} style={{ marginLeft: Spacing.two }}>
                <Ionicons name={saved ? "bookmark" : "bookmark-outline"} size={20} color={theme.text} />
              </TouchableOpacity>
            )}
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: Spacing.two + 2 }}>
            {lawyer.areas.map((a) => (
              <Badge key={a} label={areaMeta[a].short} muted />
            ))}
          </View>
        </View>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", borderTopWidth: 1, borderTopColor: theme.line, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two + 2 }}>
        <ThemedText type="smallBold">
          ★ {lawyer.rating.toFixed(1)}{" "}
          <ThemedText type="caption" themeColor="textSecondary">
            ({lawyer.reviews})
          </ThemedText>
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary" style={{ marginLeft: Spacing.three }}>
          {lawyer.years} yrs
        </ThemedText>
        <View style={{ flex: 1 }} />
        {lawyer.online && (
          <View style={{ flexDirection: "row", alignItems: "center", marginRight: Spacing.three }}>
            <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: theme.text, marginRight: 5 }} />
            <ThemedText type="label" style={{ fontSize: 9.5 }}>
              Online
            </ThemedText>
          </View>
        )}
        <ThemedText type="smallBold">{formatMoney(lawyer.fee)}</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          {" "}
          /30 min
        </ThemedText>
      </View>
    </TouchableOpacity>
  );
}
