import Avatar from "@/components/avatar";
import Button from "@/components/button";
import Container from "@/components/custom-container";
import Header from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { Badge, Card, Chip, ListRow, RuledDecor, Stat, Toggle } from "@/components/ui";
import { usePractice } from "@/context/PracticeContext";
import { Radius, Spacing, TabBarSpace } from "@/constants/theme";
import { useLegal } from "@/context/LegalContext";
import { useAppTheme, useAuth } from "@/context/PageContext";
import { useTheme } from "@/hooks/use-theme";
import { go, goReplace } from "@/lib/nav";
import { logoutUser } from "@/services/auth";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Modal, Pressable, View } from "react-native";

const clientWorkspace = [
  { title: "Consultations", subtitle: "Upcoming and past sessions", icon: "calendar-outline" as const, route: "/consultations" },
  { title: "Messages", subtitle: "Private conversations with lawyers", icon: "chatbubbles-outline" as const, route: "/messages" },
  { title: "Saved lawyers", subtitle: "Your shortlist", icon: "bookmark-outline" as const, route: "/account/saved" },
  { title: "Billing & invoices", subtitle: "Fees for your consultations", icon: "receipt-outline" as const, route: "/account/billing" },
];
const lawyerWorkspace = [
  { title: "Legal records", subtitle: "Pleadings, judgments and file notes", icon: "folder-open-outline" as const, route: "/(practice)/records" },
  { title: "Reminders", subtitle: "Deadlines and to-dos", icon: "alarm-outline" as const, route: "/(practice)/calendar" },
];
const account = [
  { title: "Edit profile", subtitle: "Name, email and phone", icon: "person-outline" as const, route: "/account/edit-profile" },
  { title: "Security", subtitle: "Biometrics, alerts and password", icon: "shield-checkmark-outline" as const, route: "/account/security" },
];
const more = [
  { title: "Help & support", subtitle: "Talk to the Docket team", icon: "help-circle-outline" as const, route: "/support" },
  { title: "Privacy & confidentiality", subtitle: "How we protect your information", icon: "document-text-outline" as const, route: "/account/privacy-policy" },
];

export default function ProfileScreen({ standalone = false }: { standalone?: boolean }) {
  const theme = useTheme();
  const { themeMode, setThemeMode } = useAppTheme();
  const { owner, updateOwner } = useAuth();
  const lawyer = owner.role === "lawyer";
  const practice = usePractice();
  const [switching, setSwitching] = useState(false);
  const { cases, consultations, documents } = useLegal();
  const [logoutVisible, setLogoutVisible] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const confirmLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutError(null);
    try {
      await logoutUser();
      setLogoutVisible(false);
      goReplace("/");
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "Unable to sign out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <Container edges={["top"]} style={{ paddingBottom: TabBarSpace }}>
      {standalone && <Header title="Profile" />}
      <View style={{ padding: Spacing.three, paddingTop: standalone ? 0 : Spacing.three }}>
        <ThemedText type="label" themeColor="textSecondary">
          {lawyer ? "Practice file" : "Client file"}
        </ThemedText>
        <ThemedText type="title" style={{ marginTop: Spacing.one }}>
          Your profile
        </ThemedText>
      </View>

      <View style={{ paddingHorizontal: Spacing.three }}>
        <View style={{ backgroundColor: theme.hero, borderRadius: Radius.lg, padding: Spacing.four - 4, overflow: "hidden" }}>
          <RuledDecor />
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Avatar name={owner.name || "Client"} size={64} onHero />
            <View style={{ flex: 1, marginLeft: Spacing.three }}>
              <ThemedText type="big" style={{ color: theme.heroText, fontSize: 22 }} numberOfLines={1}>
                {owner.name || "Client"}
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.heroMuted, marginTop: 2 }} numberOfLines={1}>
                {owner.email}
              </ThemedText>
              <View style={{ flexDirection: "row", gap: Spacing.two, marginTop: Spacing.two }}>
                <Badge onHero filled label={lawyer ? "Lawyer" : owner.plan || "Standard"} />
                {lawyer && owner.barNo ? <Badge onHero label={owner.barNo} /> : owner.memberId ? <Badge onHero label={owner.memberId} /> : null}
              </View>
            </View>
          </View>
          <View style={{ flexDirection: "row", marginTop: Spacing.four - 4, paddingTop: Spacing.three, borderTopWidth: 1, borderTopColor: theme.heroLine }}>
            {lawyer ? (
              <>
                <Stat onHero value={String(practice.openMatters.length)} label="Open matters" />
                <Stat onHero value={String(practice.clients.length)} label="Clients" />
                <Stat onHero value={String(practice.upcomingHearings.length)} label="Hearings" />
              </>
            ) : (
              <>
                <Stat onHero value={String(cases.filter((c) => c.status === "active").length)} label="Active cases" />
                <Stat onHero value={String(consultations.length)} label="Consults" />
                <Stat onHero value={String(documents.length)} label="Documents" />
              </>
            )}
          </View>
        </View>
      </View>

      <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.four, gap: Spacing.three }}>
        <Card>
          <ThemedText type="label" themeColor="textSecondary">
            Workspace
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={{ marginTop: 2, marginBottom: Spacing.three - 4 }}>
            Switch between finding legal help and running your practice.
          </ThemedText>
          <View style={{ flexDirection: "row", gap: Spacing.two }}>
            {(["client", "lawyer"] as const).map((r) => (
              <Chip
                key={r}
                label={r === "client" ? "Client" : "Lawyer"}
                icon={r === "client" ? "person-outline" : "briefcase-outline"}
                selected={owner.role === r}
                onPress={async () => {
                  if (owner.role === r || switching) return;
                  setSwitching(true);
                  try {
                    await updateOwner({ role: r });
                    goReplace(r === "lawyer" ? "/(practice)/dashboard" : "/(tabs)/home");
                  } catch (e) {
                    console.error(e);
                  } finally {
                    setSwitching(false);
                  }
                }}
              />
            ))}
          </View>
        </Card>

        <Card style={{ paddingVertical: 0 }}>
          <ListRow
            icon={themeMode === "dark" ? "moon-outline" : "sunny-outline"}
            title="Dark mode"
            subtitle={themeMode === "dark" ? "Black background, white ink" : "White paper, black ink"}
            last
            right={<Toggle value={themeMode === "dark"} onValueChange={(v) => setThemeMode(v ? "dark" : "light")} label="Dark mode" />}
          />
        </Card>

        {[lawyer ? lawyerWorkspace : clientWorkspace, account, more].map((group, gi) => (
          <Card key={gi} style={{ paddingVertical: 0 }}>
            {group.map((s, i) => (
              <ListRow key={s.title} icon={s.icon} title={s.title} subtitle={s.subtitle} onPress={() => go(s.route)} last={i === group.length - 1} />
            ))}
          </Card>
        ))}

        <Button
          title="Sign out"
          variant="danger"
          iconLeft="log-out-outline"
          center
          onPress={() => {
            setLogoutError(null);
            setLogoutVisible(true);
          }}
        />
      </View>

      <Modal visible={logoutVisible} transparent animationType="fade" onRequestClose={() => !loggingOut && setLogoutVisible(false)}>
        <View style={{ flex: 1, justifyContent: "center", padding: Spacing.four }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close sign-out dialog"
            onPress={() => !loggingOut && setLogoutVisible(false)}
            style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: theme.overlay }}
          />
          <View style={{ backgroundColor: theme.card, borderRadius: Radius.lg, padding: Spacing.four - 4, borderWidth: 1.5, borderColor: theme.text }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: Spacing.two }}>
              <Ionicons name="log-out-outline" size={22} color={theme.text} />
              <ThemedText type="large">Sign out?</ThemedText>
            </View>
            <ThemedText themeColor="textSecondary" style={{ marginTop: Spacing.two }}>
              You'll need to sign in again to see your cases and messages.
            </ThemedText>
            {logoutError && <ThemedText style={{ marginTop: Spacing.two, fontWeight: "600" }}>{logoutError}</ThemedText>}
            <View style={{ flexDirection: "row", gap: Spacing.two, marginTop: Spacing.four - 4 }}>
              <Button title="Cancel" variant="secondary" center disabled={loggingOut} onPress={() => setLogoutVisible(false)} style={{ flex: 1 }} />
              <Button title="Sign out" center loading={loggingOut} onPress={confirmLogout} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </Container>
  );
}
