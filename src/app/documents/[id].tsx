import Button from "@/components/button";
import Container from "@/components/custom-container";
import Input from "@/components/custom-input";
import Header from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { Badge, Card, DetailRow } from "@/components/ui";
import { Fonts, Radius, Spacing } from "@/constants/theme";
import { useAuth } from "@/context/PageContext";
import { useLegal } from "@/context/LegalContext";
import { docStatusLabel } from "@/data/legal";
import { useTheme } from "@/hooks/use-theme";
import { fullDate, shortDate } from "@/lib/format";
import { go } from "@/lib/nav";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, Share, View } from "react-native";

export default function DocumentDetail() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { owner } = useAuth();
  const { documents, cases, signDocument, removeDocument } = useLegal();
  const d = documents.find((x) => x.id === id);
  const c = cases.find((x) => x.id === d?.caseId);
  const [signing, setSigning] = useState(false);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!d) {
    return (
      <Container edges={["top", "bottom"]}>
        <Header title="Document" />
        <ThemedText themeColor="textSecondary" style={{ textAlign: "center", marginTop: Spacing.five }}>
          We couldn't find that document.
        </ThemedText>
      </Container>
    );
  }

  const confirmSign = () => {
    const expected = owner.name.trim().toLowerCase();
    if (!typed.trim()) return setError("Type your full name to sign.");
    if (expected && typed.trim().toLowerCase() !== expected) return setError(`Type your name exactly as "${owner.name}".`);
    setError(null);
    signDocument(d.id, typed.trim());
    setSigning(false);
  };

  const remove = () =>
    Alert.alert("Delete document?", "This removes it from your vault. Your lawyer may still hold a copy if it was shared.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          removeDocument(d.id);
          router.back();
        },
      },
    ]);

  return (
    <Container edges={["top", "bottom"]}>
      <Header title="Document" />
      <View style={{ paddingHorizontal: Spacing.three }}>
        {/* Paper preview */}
        <View style={{ borderWidth: 1.5, borderColor: theme.text, borderRadius: 2, padding: Spacing.four - 4, backgroundColor: theme.card }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <ThemedText type="label" themeColor="textSecondary">
              {d.kind}
            </ThemedText>
            <Badge label={docStatusLabel[d.status]} filled={d.status === "needs-signature"} muted={d.status === "draft" || d.status === "shared"} />
          </View>
          <ThemedText type="large" style={{ marginTop: Spacing.three, fontSize: 24, lineHeight: 30 }}>
            {d.name}
          </ThemedText>
          <View style={{ marginTop: Spacing.three, gap: 9 }}>
            {[1, 0.94, 0.98, 0.7, 1, 0.9, 0.55].map((w, i) => (
              <View key={i} style={{ height: 6, width: `${w * 100}%`, backgroundColor: theme.line }} />
            ))}
          </View>
          <View style={{ marginTop: Spacing.four, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }}>
            <View style={{ width: "58%" }}>
              {d.status === "signed" ? (
                <ThemedText style={{ fontFamily: Fonts.serif, fontStyle: "italic", fontSize: 24, lineHeight: 30 }} numberOfLines={1}>
                  {d.signedBy}
                </ThemedText>
              ) : null}
              <View style={{ height: 1.5, backgroundColor: theme.text, marginTop: 4 }} />
              <ThemedText type="label" themeColor="textSecondary" style={{ marginTop: 4, fontSize: 9 }}>
                {d.status === "signed" ? `Signed ${d.signedAt ? shortDate(d.signedAt) : ""}` : "Signature"}
              </ThemedText>
            </View>
          </View>
        </View>

        <Card style={{ marginTop: Spacing.three, paddingVertical: Spacing.one }}>
          <DetailRow label="Added" value={fullDate(d.ts)} />
          <DetailRow label="Size" value={d.size} />
          <DetailRow label="Case" value={c ? c.title : "Not linked"} last />
        </Card>

        {d.status === "needs-signature" &&
          (signing ? (
            <Card ink style={{ marginTop: Spacing.three }}>
              <ThemedText type="label" style={{ color: theme.heroMuted }}>
                Sign electronically
              </ThemedText>
              <ThemedText style={{ color: theme.heroText, marginTop: Spacing.two, lineHeight: 22 }}>
                Type your full name to add your electronic signature to this document.
              </ThemedText>
              <View style={{ backgroundColor: theme.background, borderRadius: Radius.sm, paddingHorizontal: Spacing.three, marginTop: Spacing.three }}>
                <Input placeholder={owner.name || "Your full name"} value={typed} onChangeText={setTyped} error={error} autoCapitalize="words" />
              </View>
              <View style={{ flexDirection: "row", gap: Spacing.two, marginTop: Spacing.three }}>
                <Button variant="ghostInverse" center title="Cancel" onPress={() => setSigning(false)} style={{ flex: 1 }} />
                <Button variant="inverse" center title="Sign document" onPress={confirmSign} style={{ flex: 1.4 }} />
              </View>
            </Card>
          ) : (
            <Button title="Review & sign" icon="create-outline" onPress={() => setSigning(true)} style={{ marginTop: Spacing.four }} />
          ))}

        <View style={{ flexDirection: "row", gap: Spacing.two + 2, marginTop: Spacing.three }}>
          <Button variant="secondary" center small iconLeft="share-outline" title="Share" onPress={() => Share.share({ message: `${d.name} (${d.kind}) shared from Docket` })} style={{ flex: 1 }} />
          {c && <Button variant="secondary" center small iconLeft="briefcase-outline" title="Open case" onPress={() => go(`/cases/${c.id}`)} style={{ flex: 1 }} />}
          <Button variant="danger" center small iconLeft="trash-outline" title="Delete" onPress={remove} style={{ flex: 1 }} />
        </View>
      </View>
    </Container>
  );
}
