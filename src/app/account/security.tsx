import Container from "@/components/custom-container";
import Header from "@/components/header";
import { Card, ListRow, Toggle } from "@/components/ui";
import { Spacing } from "@/constants/theme";
import { go } from "@/lib/nav";
import { useState } from "react";
import { View } from "react-native";

export default function Security() {
  const [bio, setBio] = useState(true);
  const [alerts, setAlerts] = useState(true);
  const [twoFa, setTwoFa] = useState(false);

  return (
    <Container edges={["top", "bottom"]}>
      <Header title="Security" />
      <View style={{ paddingHorizontal: Spacing.three, gap: Spacing.three }}>
        <Card style={{ paddingVertical: 0 }}>
          <ListRow icon="finger-print" title="Biometric sign-in" subtitle="Use fingerprint or Face ID" right={<Toggle value={bio} onValueChange={setBio} label="Biometric sign-in" />} />
          <ListRow icon="notifications-outline" title="Case & consultation alerts" subtitle="Get notified about updates and reminders" right={<Toggle value={alerts} onValueChange={setAlerts} label="Case and consultation alerts" />} />
          <ListRow icon="shield-checkmark-outline" title="Two-factor authentication" subtitle="Extra code when signing in" right={<Toggle value={twoFa} onValueChange={setTwoFa} label="Two-factor authentication" />} last />
        </Card>
        <Card style={{ paddingVertical: 0 }}>
          <ListRow icon="key-outline" title="Change password" subtitle="We'll email you a reset link" onPress={() => go("/auth/forgot")} last />
        </Card>
      </View>
    </Container>
  );
}
