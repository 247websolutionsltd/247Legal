import Avatar from "@/components/avatar";
import Button from "@/components/button";
import Container from "@/components/custom-container";
import Header from "@/components/header";
import { RoundButton } from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { Badge, Card, DetailRow, RuledDecor, SectionHeader, Stat } from "@/components/ui";
import { Radius, Spacing } from "@/constants/theme";
import { useLegal } from "@/context/LegalContext";
import { areaMeta, getLawyer, SLOTS, isSlotTaken } from "@/data/legal";
import { useTheme } from "@/hooks/use-theme";
import { formatMoney, startOfDay } from "@/lib/format";
import { go, goWith } from "@/lib/nav";
import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";

export default function LawyerProfile() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { saved, toggleSaved } = useLegal();
  const lawyer = getLawyer(id);

  if (!lawyer) {
    return (
      <Container edges={["top", "bottom"]}>
        <Header title="Lawyer" />
        <ThemedText themeColor="textSecondary" style={{ textAlign: "center", marginTop: Spacing.five }}>
          We couldn't find that lawyer.
        </ThemedText>
      </Container>
    );
  }

  const isSaved = saved.includes(lawyer.id);
  const today = startOfDay(Date.now());
  const freeToday = SLOTS.filter((s) => !isSlotTaken(lawyer.id, today + 86_400_000, s)).length;

  return (
    <Container edges={["top", "bottom"]}>
      <Header
        title="Lawyer profile"
        right={<RoundButton icon={isSaved ? "bookmark" : "bookmark-outline"} label={isSaved ? "Remove from saved" : "Save lawyer"} onPress={() => toggleSaved(lawyer.id)} />}
      />
      <View style={{ paddingHorizontal: Spacing.three }}>
        {/* Cover */}
        <View style={{ backgroundColor: theme.hero, borderRadius: Radius.lg, padding: Spacing.four - 4, overflow: "hidden" }}>
          <RuledDecor />
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Avatar name={lawyer.name} size={72} onHero />
            <View style={{ flex: 1, marginLeft: Spacing.three }}>
              <ThemedText type="large" style={{ color: theme.heroText, fontSize: 24, lineHeight: 29 }}>
                {lawyer.name}
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.heroMuted, marginTop: 2 }}>
                {lawyer.title}
              </ThemedText>
              <View style={{ marginTop: Spacing.two }}>
                <Badge label={lawyer.online ? "Online now" : "Offline"} onHero filled={lawyer.online} />
              </View>
            </View>
          </View>
          <View style={{ flexDirection: "row", marginTop: Spacing.four - 4, paddingTop: Spacing.three, borderTopWidth: 1, borderTopColor: theme.heroLine }}>
            <Stat onHero value={lawyer.rating.toFixed(1)} label={`${lawyer.reviews} reviews`} />
            <Stat onHero value={`${lawyer.years}`} label="Years" />
            <Stat onHero value={`${lawyer.casesWon}+`} label="Cases won" />
          </View>
        </View>

        {/* About */}
        <View style={{ marginTop: Spacing.five - 8 }}>
          <SectionHeader title="About" />
          <ThemedText themeColor="textSecondary" style={{ lineHeight: 24 }}>
            {lawyer.bio}
          </ThemedText>
        </View>

        <View style={{ marginTop: Spacing.four }}>
          <SectionHeader title="Practice areas" />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: Spacing.two }}>
            {lawyer.areas.map((a) => (
              <Badge key={a} label={areaMeta[a].label} />
            ))}
          </View>
        </View>

        <View style={{ marginTop: Spacing.four }}>
          <SectionHeader title="Details" />
          <Card style={{ paddingVertical: Spacing.one }}>
            <DetailRow label="Location" value={lawyer.city} />
            <DetailRow label="Languages" value={lawyer.languages.join(", ")} />
            <DetailRow label="Bar no." value={lawyer.barNo} />
            <DetailRow label="Consultation" value={`${formatMoney(lawyer.fee)} · 30 min`} />
            <DetailRow label="Tomorrow" value={`${freeToday} slots open`} last />
          </Card>
        </View>

        <View style={{ flexDirection: "row", gap: Spacing.two + 2, marginTop: Spacing.four }}>
          <Button variant="secondary" center title="Message" iconLeft="chatbubble-outline" onPress={() => go(`/messages/${lawyer.id}`)} style={{ flex: 1 }} />
          <Button center title="Book now" onPress={() => goWith("/book/[id]", { id: lawyer.id })} style={{ flex: 1.3 }} />
        </View>
        <ThemedText type="caption" themeColor="inkSoft" style={{ textAlign: "center", marginTop: Spacing.three, lineHeight: 17 }}>
          Every lawyer's licence is verified before they appear here. You are invoiced after your consultation.
        </ThemedText>
      </View>
    </Container>
  );
}
