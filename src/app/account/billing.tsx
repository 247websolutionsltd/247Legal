import Container from "@/components/custom-container";
import Header from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { Badge, Card, EmptyState } from "@/components/ui";
import { Spacing } from "@/constants/theme";
import { useLegal } from "@/context/LegalContext";
import { getLawyer } from "@/data/legal";
import { useTheme } from "@/hooks/use-theme";
import { formatMoney, shortDate } from "@/lib/format";
import { go } from "@/lib/nav";
import { TouchableOpacity, View } from "react-native";

export default function Billing() {
  const theme = useTheme();
  const { consultations } = useLegal();
  const rows = consultations.filter((c) => c.status !== "cancelled").sort((a, b) => b.ts - a.ts);
  const due = rows.filter((c) => c.status === "completed").reduce((s, c) => s + c.fee, 0);

  return (
    <Container edges={["top", "bottom"]}>
      <Header title="Billing" />
      <View style={{ paddingHorizontal: Spacing.three }}>
        <Card ink>
          <ThemedText type="label" style={{ color: theme.heroMuted }}>
            Consultation fees to date
          </ThemedText>
          <ThemedText type="display" style={{ color: theme.heroText, marginTop: Spacing.two }}>
            {formatMoney(due)}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.heroMuted, marginTop: Spacing.two }}>
            Fees are invoiced after each completed session.
          </ThemedText>
        </Card>

        <ThemedText type="label" themeColor="textSecondary" style={{ marginTop: Spacing.four, marginBottom: Spacing.two }}>
          Invoices
        </ThemedText>
        {rows.length === 0 ? (
          <EmptyState icon="receipt-outline" title="No invoices yet" text="Invoices for your consultations will appear here." />
        ) : (
          <View style={{ borderTopWidth: 2, borderTopColor: theme.text }}>
            {rows.map((c) => (
              <TouchableOpacity
                key={c.id}
                onPress={() => go(`/consultation/${c.id}`)}
                activeOpacity={0.6}
                style={{ flexDirection: "row", alignItems: "center", paddingVertical: Spacing.three - 2, borderBottomWidth: 1, borderBottomColor: theme.line }}
              >
                <View style={{ flex: 1 }}>
                  <ThemedText type="smallBold">{getLawyer(c.lawyerId)?.name}</ThemedText>
                  <ThemedText type="caption" themeColor="textSecondary" style={{ marginTop: 2 }}>
                    {c.reference} · {shortDate(c.ts)}
                  </ThemedText>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <ThemedText type="amount">{formatMoney(c.fee)}</ThemedText>
                  <View style={{ marginTop: 4 }}>
                    <Badge label={c.status === "completed" ? "Invoiced" : "After session"} muted={c.status !== "completed"} filled={c.status === "completed"} />
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    </Container>
  );
}
