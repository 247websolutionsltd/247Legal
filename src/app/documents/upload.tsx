import Button from "@/components/button";
import Container from "@/components/custom-container";
import Input from "@/components/custom-input";
import Header from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { Chip, SectionHeader } from "@/components/ui";
import { Radius, Spacing } from "@/constants/theme";
import { useLegal } from "@/context/LegalContext";
import { DocKind, docKinds } from "@/data/legal";
import { useTheme } from "@/hooks/use-theme";
import { goReplace } from "@/lib/nav";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";

export default function UploadDocument() {
  const theme = useTheme();
  const params = useLocalSearchParams<{ caseId?: string }>();
  const { cases, addDocument } = useLegal();
  const [name, setName] = useState("");
  const [kind, setKind] = useState<DocKind>("Contract");
  const [caseId, setCaseId] = useState<string | undefined>(params.caseId);
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    if (name.trim().length < 3) return setError("Give the document a name.");
    setError(null);
    const d = addDocument({ name, kind, caseId });
    goReplace(`/documents/${d.id}`);
  };

  return (
    <Container edges={["top", "bottom"]}>
      <Header title="Add document" />
      <View style={{ paddingHorizontal: Spacing.three }}>
        <View style={{ alignItems: "center", paddingVertical: Spacing.five, borderWidth: 1.5, borderStyle: "dashed", borderColor: theme.text, borderRadius: Radius.lg }}>
          <Ionicons name="cloud-upload-outline" size={34} color={theme.text} />
          <ThemedText type="big" style={{ marginTop: Spacing.two + 2 }}>
            Upload a file
          </ThemedText>
          <ThemedText type="caption" themeColor="textSecondary" style={{ marginTop: 4, textAlign: "center", paddingHorizontal: Spacing.four }}>
            PDF, Word or image up to 20 MB. Files are encrypted and only visible to you and your lawyer.
          </ThemedText>
        </View>
        <ThemedText type="caption" themeColor="inkSoft" style={{ marginTop: Spacing.two, textAlign: "center" }}>
          File picking connects to your storage provider. For now this saves the document record.
        </ThemedText>

        <Input label="Document name" placeholder="e.g. Tenancy agreement" value={name} onChangeText={setName} error={error} />

        <View style={{ marginTop: Spacing.three }}>
          <SectionHeader title="Type" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.two }}>
            {docKinds.map((k) => (
              <Chip key={k} label={k} selected={kind === k} onPress={() => setKind(k)} />
            ))}
          </ScrollView>
        </View>

        <View style={{ marginTop: Spacing.four }}>
          <SectionHeader title="Attach to a case" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.two }}>
            <Chip label="None" selected={!caseId} onPress={() => setCaseId(undefined)} />
            {cases
              .filter((c) => c.status === "active")
              .map((c) => (
                <Chip key={c.id} label={c.title} selected={caseId === c.id} onPress={() => setCaseId(c.id)} />
              ))}
          </ScrollView>
        </View>

        <Button title="Save document" icon="arrow-forward" onPress={save} style={{ marginTop: Spacing.five }} />
      </View>
    </Container>
  );
}
