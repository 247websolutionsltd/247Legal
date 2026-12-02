import Button from "@/components/button";
import Container from "@/components/custom-container";
import { ThemedText } from "@/components/themed-text";
import { Card, DetailRow } from "@/components/ui";
import { Fonts, Radius, Spacing } from "@/constants/theme";
import { useLegal } from "@/context/LegalContext";
import { getLawyer, modeMeta } from "@/data/legal";
import { useTheme } from "@/hooks/use-theme";
import { fullDate } from "@/lib/format";
import { go, goReplace } from "@/lib/nav";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";

export default function BookSuccess() {
  const theme = useTheme();
  const { cid } = useLocalSearchParams<{ cid?: string }>();
  const { consultations } = useLegal();
  const c = consultations.find((x) => x.id === cid);
  const lawyer = getLawyer(c?.lawyerId);

  return (
    <Container edges={["top", "bottom"]}>
      <View style={{ paddingHorizontal: Spacing.three, paddingTop: Spacing.five }}>
        <View style={{ width: 72, height: 72, borderRadius: Radius.sm, backgroundColor: theme.cta, alignItems: "center", justifyContent: "center" }}>
          <Ionicons name="checkmark" size={40} color={theme.ctaText} />
        </View>
        <ThemedText type="label" themeColor="textSecondary" style={{ marginTop: Spacing.four }}>
          Booking confirmed
        </ThemedText>
        <ThemedText style={{ fontFamily: Fonts.serif, fontSize: 40, lineHeight: 44, fontWeight: "700", letterSpacing: -1, marginTop: Spacing.one + 2 }}>
          You're all{"\n"}set.
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={{ marginTop: Spacing.three, lineHeight: 24 }}>
          {lawyer ? `${lawyer.name} has your request and will review your note before you meet.` : "Your lawyer has your request."} We'll remind you before it starts.
        </ThemedText>

        {c && lawyer && (
          <Card style={{ marginTop: Spacing.four, paddingVertical: Spacing.one }}>
            <DetailRow label="Lawyer" value={lawyer.name} />
            <DetailRow label="When" value={fullDate(c.ts)} />
            <DetailRow label="Format" value={modeMeta[c.mode].label} />
            <DetailRow label="Reference" value={c.reference} last />
          </Card>
        )}

        {c && <Button title="View consultation" icon="arrow-forward" onPress={() => goReplace(`/consultation/${c.id}`)} style={{ marginTop: Spacing.four }} />}
        <Button title="Back to home" variant="secondary" onPress={() => go("/(tabs)/home")} style={{ marginTop: Spacing.three }} />
      </View>
    </Container>
  );
}
