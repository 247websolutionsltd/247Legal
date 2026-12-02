import Container from "@/components/custom-container";
import Header from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { Brand } from "@/constants/brand";
import { Spacing } from "@/constants/theme";
import { View } from "react-native";

const sections = [
  { t: "Confidential by design", b: "Messages, documents and case notes you share with a lawyer through the app are visible only to you and that lawyer. We don't read them and we never use them for advertising." },
  { t: "Information we collect", b: "The details you give us (name, phone, email), your bookings and the files you upload, plus basic device data used to keep your account secure." },
  { t: "How we use it", b: "To connect you with lawyers, schedule consultations, deliver documents and notifications, prevent fraud and meet our legal obligations. We never sell your personal data." },
  { t: "How we protect it", b: "Data is encrypted in transit and at rest. Access is restricted to the people who need it, and sensitive actions can require biometrics or two-factor authentication." },
  { t: "Your choices", b: `You can update your details in Profile at any time, or contact ${Brand.supportEmail} to request a copy of your data or close your account.` },
  { t: "Not legal advice", b: Brand.notice },
];

export default function Privacy() {
  return (
    <Container edges={["top", "bottom"]}>
      <Header title="Privacy & confidentiality" />
      <View style={{ paddingHorizontal: Spacing.three }}>
        <ThemedText themeColor="textSecondary" style={{ lineHeight: 24 }}>
          At {Brand.name}, your matters are private. Here's a plain-English summary of how we handle your information.
        </ThemedText>
        {sections.map((s, i) => (
          <View key={s.t} style={{ marginTop: Spacing.four }}>
            <ThemedText type="label" themeColor="textSecondary">
              {String(i + 1).padStart(2, "0")}
            </ThemedText>
            <ThemedText type="big" style={{ marginTop: 2 }}>
              {s.t}
            </ThemedText>
            <ThemedText themeColor="textSecondary" style={{ marginTop: Spacing.two, lineHeight: 24 }}>
              {s.b}
            </ThemedText>
          </View>
        ))}
        <ThemedText type="caption" themeColor="textSecondary" style={{ marginTop: Spacing.five }}>
          Placeholder text. Replace with your legal team's policy before launch.
        </ThemedText>
      </View>
    </Container>
  );
}
