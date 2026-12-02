import Container from "@/components/custom-container";
import Header from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { Card, ListRow } from "@/components/ui";
import { Brand } from "@/constants/brand";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Linking, TouchableOpacity, View } from "react-native";

const faqs = [
  { q: "How do I book a consultation?", a: "Open a lawyer's profile, tap Book now, then choose a day, a time and how you'd like to meet. You'll get a confirmation and a reminder." },
  { q: "How much does it cost?", a: "Every lawyer shows their fee for a 30 minute consultation before you book. You are invoiced after the session, and you can cancel free of charge up to 2 hours before it starts." },
  { q: "Is what I share kept confidential?", a: "Yes. Messages and documents are private between you and your lawyer, and are encrypted in transit and at rest." },
  { q: "Can I sign documents in the app?", a: "Yes. When a lawyer asks for your signature, the document appears under Documents with a 'Needs signature' label. Open it and type your name to sign." },
  { q: "What if I have an urgent matter?", a: "Call our priority line from the Home screen. For arrests or immediate danger, contact the police or emergency services first." },
];

export default function Support() {
  const theme = useTheme();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <Container edges={["top", "bottom"]}>
      <Header title="Help & support" />
      <View style={{ paddingHorizontal: Spacing.three }}>
        <Card style={{ paddingVertical: 0 }}>
          <ListRow icon="mail-outline" title="Email us" subtitle={Brand.supportEmail} onPress={() => Linking.openURL(`mailto:${Brand.supportEmail}`)} />
          <ListRow icon="call-outline" title="Call us" subtitle={Brand.supportPhone} onPress={() => Linking.openURL(`tel:${Brand.supportPhone.replace(/\s/g, "")}`)} last />
        </Card>

        <ThemedText type="label" themeColor="textSecondary" style={{ marginTop: Spacing.five, marginBottom: Spacing.three }}>Common questions</ThemedText>
        <View style={{ gap: Spacing.two + 2 }}>
          {faqs.map((f, i) => (
            <Card key={f.q} onPress={() => setOpen(open === i ? null : i)}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <ThemedText type="smallBold" style={{ flex: 1 }}>{f.q}</ThemedText>
                <Ionicons name={open === i ? "remove" : "add"} size={20} color={theme.text} />
              </View>
              {open === i && <ThemedText type="small" themeColor="textSecondary" style={{ marginTop: Spacing.two, lineHeight: 21 }}>{f.a}</ThemedText>}
            </Card>
          ))}
        </View>
      </View>
    </Container>
  );
}
