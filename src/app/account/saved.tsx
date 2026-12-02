import Button from "@/components/button";
import Container from "@/components/custom-container";
import Header from "@/components/header";
import LawyerCard from "@/components/lawyer-card";
import { EmptyState } from "@/components/ui";
import { Spacing } from "@/constants/theme";
import { useLegal } from "@/context/LegalContext";
import { lawyers } from "@/data/legal";
import { go } from "@/lib/nav";
import { View } from "react-native";

export default function Saved() {
  const { saved, toggleSaved } = useLegal();
  const list = lawyers.filter((l) => saved.includes(l.id));
  return (
    <Container edges={["top", "bottom"]}>
      <Header title="Saved lawyers" />
      <View style={{ paddingHorizontal: Spacing.three, gap: Spacing.three - 4 }}>
        {list.length === 0 ? (
          <EmptyState icon="bookmark-outline" title="Nothing saved yet" text="Tap the bookmark on any lawyer to keep a shortlist here.">
            <Button small title="Browse lawyers" onPress={() => go("/(tabs)/lawyers")} />
          </EmptyState>
        ) : (
          list.map((l) => <LawyerCard key={l.id} lawyer={l} saved onToggleSaved={() => toggleSaved(l.id)} onPress={() => go(`/lawyers/${l.id}`)} />)
        )}
      </View>
    </Container>
  );
}
