import Avatar from "@/components/avatar";
import { RoundButton } from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { Radius, Spacing } from "@/constants/theme";
import { useLegal } from "@/context/LegalContext";
import { getLawyer } from "@/data/legal";
import { useTheme } from "@/hooks/use-theme";
import { dayLabel, timeLabel } from "@/lib/format";
import { go } from "@/lib/nav";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Chat() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { threads, sendMessage } = useLegal();
  const lawyer = getLawyer(id);
  const msgs = (id && threads[id]) || [];
  const [text, setText] = useState("");
  const scroller = useRef<ScrollView>(null);

  useEffect(() => {
    const t = setTimeout(() => scroller.current?.scrollToEnd({ animated: true }), 60);
    return () => clearTimeout(t);
  }, [msgs.length]);

  if (!lawyer) return null;

  const send = () => {
    if (!text.trim()) return;
    sendMessage(lawyer.id, text);
    setText("");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={["top", "bottom"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: Spacing.three, paddingVertical: Spacing.two + 2, borderBottomWidth: 1, borderBottomColor: theme.line }}>
          <RoundButton icon="arrow-back" label="Go back" onPress={() => router.back()} />
          <TouchableOpacity onPress={() => go(`/lawyers/${lawyer.id}`)} style={{ flexDirection: "row", alignItems: "center", flex: 1, marginLeft: Spacing.three }}>
            <Avatar name={lawyer.name} size={40} solid />
            <View style={{ marginLeft: Spacing.two + 2, flex: 1 }}>
              <ThemedText type="smallBold" numberOfLines={1}>
                {lawyer.name}
              </ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                {lawyer.online ? "Online now" : "Replies within a working day"}
              </ThemedText>
            </View>
          </TouchableOpacity>
          <Ionicons name="lock-closed-outline" size={18} color={theme.text} />
        </View>

        <ScrollView ref={scroller} contentContainerStyle={{ padding: Spacing.three, flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <View style={{ alignItems: "center", marginBottom: Spacing.three }}>
            <ThemedText type="label" themeColor="inkSoft" style={{ textAlign: "center", fontSize: 9.5, lineHeight: 14 }}>
              End-to-end private · attorney–client conversation
            </ThemedText>
          </View>
          {msgs.length === 0 && (
            <ThemedText themeColor="textSecondary" style={{ textAlign: "center", marginTop: Spacing.four, lineHeight: 22 }}>
              Say hello and briefly describe what you need help with.
            </ThemedText>
          )}
          {msgs.map((m, i) => {
            const mine = m.from === "me";
            const showDay = i === 0 || dayLabel(m.ts) !== dayLabel(msgs[i - 1].ts);
            return (
              <View key={m.id}>
                {showDay && (
                  <ThemedText type="label" themeColor="textSecondary" style={{ textAlign: "center", marginVertical: Spacing.three, fontSize: 9.5 }}>
                    {dayLabel(m.ts)}
                  </ThemedText>
                )}
                <View style={{ alignItems: mine ? "flex-end" : "flex-start", marginBottom: Spacing.two }}>
                  <View
                    style={{
                      maxWidth: "82%",
                      paddingVertical: 10,
                      paddingHorizontal: 14,
                      borderRadius: Radius.md,
                      backgroundColor: mine ? theme.cta : "transparent",
                      borderWidth: 1,
                      borderColor: mine ? theme.cta : theme.line,
                    }}
                  >
                    <ThemedText style={{ color: mine ? theme.ctaText : theme.text, lineHeight: 22 }}>{m.text}</ThemedText>
                  </View>
                  <ThemedText type="caption" themeColor="inkSoft" style={{ marginTop: 3, fontSize: 10.5 }}>
                    {timeLabel(m.ts)}
                  </ThemedText>
                </View>
              </View>
            );
          })}
        </ScrollView>

        <View style={{ flexDirection: "row", alignItems: "flex-end", padding: Spacing.three - 4, gap: Spacing.two, borderTopWidth: 1, borderTopColor: theme.line }}>
          <View style={{ flex: 1, borderWidth: 1.5, borderColor: theme.text, borderRadius: Radius.sm, paddingHorizontal: Spacing.three - 2 }}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Write a message"
              placeholderTextColor={theme.inkSoft}
              selectionColor={theme.text}
              multiline
              accessibilityLabel="Message"
              style={[{ color: theme.text, fontSize: 16, maxHeight: 110, minHeight: 44, paddingVertical: 11 }, { outlineStyle: "none" } as object]}
            />
          </View>
          <TouchableOpacity
            onPress={send}
            disabled={!text.trim()}
            accessibilityRole="button"
            accessibilityLabel="Send message"
            style={{ width: 48, height: 48, borderRadius: Radius.sm, backgroundColor: theme.cta, alignItems: "center", justifyContent: "center", opacity: text.trim() ? 1 : 0.35 }}
          >
            <Ionicons name="arrow-up" size={22} color={theme.ctaText} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
