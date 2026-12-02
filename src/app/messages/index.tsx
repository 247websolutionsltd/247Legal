import Avatar from "@/components/avatar";
import Button from "@/components/button";
import Container from "@/components/custom-container";
import Header from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { EmptyState } from "@/components/ui";
import { Spacing } from "@/constants/theme";
import { useLegal } from "@/context/LegalContext";
import { getLawyer } from "@/data/legal";
import { useTheme } from "@/hooks/use-theme";
import { timeAgo } from "@/lib/format";
import { go } from "@/lib/nav";
import { Ionicons } from "@expo/vector-icons";
import { TouchableOpacity, View } from "react-native";

export default function Messages() {
  const theme = useTheme();
  const { threads } = useLegal();
  const rows = Object.entries(threads)
    .filter(([, m]) => m.length > 0)
    .map(([lawyerId, m]) => ({ lawyer: getLawyer(lawyerId), last: m[m.length - 1] }))
    .filter((r) => r.lawyer)
    .sort((a, b) => b.last.ts - a.last.ts);

  return (
    <Container edges={["top", "bottom"]}>
      <Header title="Messages" />
      <View style={{ paddingHorizontal: Spacing.three }}>
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: Spacing.three }}>
          <Ionicons name="lock-closed-outline" size={14} color={theme.textSecondary} />
          <ThemedText type="caption" themeColor="textSecondary" style={{ marginLeft: 6 }}>
            Private and confidential. Only you and your lawyer can read these.
          </ThemedText>
        </View>
        {rows.length === 0 ? (
          <EmptyState icon="chatbubbles-outline" title="No conversations yet" text="Message a lawyer from their profile to start a secure conversation.">
            <Button small title="Find a lawyer" onPress={() => go("/(tabs)/lawyers")} />
          </EmptyState>
        ) : (
          <View style={{ borderTopWidth: 2, borderTopColor: theme.text }}>
            {rows.map(({ lawyer, last }) => (
              <TouchableOpacity
                key={lawyer!.id}
                onPress={() => go(`/messages/${lawyer!.id}`)}
                activeOpacity={0.6}
                style={{ flexDirection: "row", alignItems: "center", paddingVertical: Spacing.three, borderBottomWidth: 1, borderBottomColor: theme.line }}
              >
                <Avatar name={lawyer!.name} size={50} solid />
                <View style={{ flex: 1, marginLeft: Spacing.three }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <ThemedText type="smallBold">{lawyer!.name}</ThemedText>
                    <ThemedText type="caption" themeColor="textSecondary">
                      {timeAgo(last.ts)}
                    </ThemedText>
                  </View>
                  <ThemedText type="small" themeColor="textSecondary" numberOfLines={1} style={{ marginTop: 2 }}>
                    {last.from === "me" ? "You: " : ""}
                    {last.text}
                  </ThemedText>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    </Container>
  );
}
