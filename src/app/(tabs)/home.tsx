import Avatar from "@/components/avatar";
import Button from "@/components/button";
import Container from "@/components/custom-container";
import { Logo } from "@/components/brand";
import { RoundButton } from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { Badge, Card, Disclaimer, IconBadge, RuledDecor, SectionHeader, SegmentBar } from "@/components/ui";
import { Brand } from "@/constants/brand";
import { Fonts, Radius, Spacing, TabBarSpace } from "@/constants/theme";
import { useAuth } from "@/context/PageContext";
import { useLegal } from "@/context/LegalContext";
import { areaMeta, areaOrder, CASE_STAGES, getLawyer, lawyers, modeMeta } from "@/data/legal";
import { useTheme } from "@/hooks/use-theme";
import { dateParts, greeting, shortDate, timeLabel, untilLabel } from "@/lib/format";
import { go, goWith } from "@/lib/nav";
import { Ionicons } from "@expo/vector-icons";
import { Linking, ScrollView, TouchableOpacity, View } from "react-native";

const quick = [
  { label: "Find\nlawyer", icon: "search-outline", route: "/(tabs)/lawyers" },
  { label: "New\ncase", icon: "add-circle-outline", route: "/cases/new" },
  { label: "Add\ndocument", icon: "cloud-upload-outline", route: "/documents/upload" },
  { label: "Messages", icon: "chatbubbles-outline", route: "/messages" },
] as const;

export default function Home() {
  const theme = useTheme();
  const { owner } = useAuth();
  const { upcoming, cases, needsSignature, unreadNotifications, threads } = useLegal();
  const firstName = owner.name.split(" ")[0] || "there";
  const next = upcoming[0];
  const nextLawyer = getLawyer(next?.lawyerId);
  const nextParts = next ? dateParts(next.ts) : null;
  const active = cases.filter((c) => c.status === "active");
  const topLawyers = [...lawyers].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews).slice(0, 5);
  const hasMessages = Object.values(threads).some((t) => t.length > 0);
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  return (
    <Container edges={["top"]} style={{ paddingBottom: TabBarSpace }}>
      {/* Masthead */}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: Spacing.three, paddingTop: Spacing.two, paddingBottom: Spacing.three }}>
        <Logo size={34} />
        <View style={{ flexDirection: "row", gap: Spacing.two }}>
          <RoundButton icon="chatbubble-outline" label="Messages" dot={hasMessages} onPress={() => go("/messages")} />
          <RoundButton icon="notifications-outline" label="Notifications" dot={unreadNotifications > 0} onPress={() => go("/notifications")} />
        </View>
      </View>
      <View style={{ height: 3, backgroundColor: theme.text, marginHorizontal: Spacing.three }} />
      <View style={{ height: 1, backgroundColor: theme.text, marginHorizontal: Spacing.three, marginTop: 2 }} />

      {/* Greeting */}
      <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.four }}>
        <ThemedText type="label" themeColor="textSecondary">
          {today}
        </ThemedText>
        <ThemedText type="display" style={{ marginTop: Spacing.two }}>
          {greeting()},{"\n"}
          {firstName}.
        </ThemedText>
      </View>

      {/* Search */}
      <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.four }}>
        <TouchableOpacity
          onPress={() => go("/(tabs)/lawyers")}
          activeOpacity={0.8}
          accessibilityRole="search"
          accessibilityLabel="Search lawyers"
          style={{ flexDirection: "row", alignItems: "center", height: 54, borderWidth: 1.5, borderColor: theme.text, borderRadius: Radius.sm, paddingHorizontal: Spacing.three }}
        >
          <Ionicons name="search-outline" size={19} color={theme.text} />
          <ThemedText themeColor="textSecondary" style={{ flex: 1, marginLeft: Spacing.two + 2 }}>
            Search lawyers or practice areas
          </ThemedText>
          <Ionicons name="options-outline" size={19} color={theme.text} />
        </TouchableOpacity>
      </View>

      {/* Next consultation */}
      <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.four }}>
        <View style={{ backgroundColor: theme.hero, borderRadius: Radius.lg, padding: Spacing.four - 4, overflow: "hidden" }}>
          <RuledDecor glyph={false} />
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <ThemedText type="label" style={{ color: theme.heroMuted }}>
              Next consultation
            </ThemedText>
            {next ? <Badge label={untilLabel(next.ts)} onHero filled /> : null}
          </View>

          {next && nextLawyer && nextParts ? (
            <>
              <View style={{ flexDirection: "row", alignItems: "stretch", marginTop: Spacing.three }}>
                <View style={{ paddingRight: Spacing.three, borderRightWidth: 1, borderRightColor: theme.heroLine, alignItems: "center", justifyContent: "center", minWidth: 74 }}>
                  <ThemedText type="label" style={{ color: theme.heroMuted }}>
                    {nextParts.weekday}
                  </ThemedText>
                  <ThemedText style={{ color: theme.heroText, fontFamily: Fonts.serif, fontSize: 46, lineHeight: 52, fontWeight: "700" }}>{nextParts.day}</ThemedText>
                  <ThemedText type="label" style={{ color: theme.heroMuted }}>
                    {nextParts.month}
                  </ThemedText>
                </View>
                <View style={{ flex: 1, marginLeft: Spacing.three, justifyContent: "center" }}>
                  <ThemedText type="big" style={{ color: theme.heroText }} numberOfLines={1}>
                    {nextLawyer.name}
                  </ThemedText>
                  <ThemedText type="small" style={{ color: theme.heroMuted, marginTop: 2 }} numberOfLines={1}>
                    {nextLawyer.title}
                  </ThemedText>
                  <View style={{ flexDirection: "row", alignItems: "center", marginTop: Spacing.two + 2 }}>
                    <Ionicons name={modeMeta[next.mode].icon} size={15} color={theme.heroText} />
                    <ThemedText type="smallBold" style={{ color: theme.heroText, marginLeft: 6 }}>
                      {timeLabel(next.ts)} · {modeMeta[next.mode].label}
                    </ThemedText>
                  </View>
                </View>
              </View>
              <View style={{ flexDirection: "row", gap: Spacing.two, marginTop: Spacing.four - 4 }}>
                <Button variant="inverse" small center title="Details" onPress={() => go(`/consultation/${next.id}`)} style={{ flex: 1 }} />
                <Button variant="ghostInverse" small center title="Message" iconLeft="chatbubble-outline" onPress={() => go(`/messages/${next.lawyerId}`)} style={{ flex: 1 }} />
              </View>
            </>
          ) : (
            <>
              <ThemedText type="large" style={{ color: theme.heroText, marginTop: Spacing.three }}>
                Nothing booked yet.
              </ThemedText>
              <ThemedText style={{ color: theme.heroMuted, marginTop: Spacing.two, lineHeight: 22 }}>
                Speak to a verified lawyer by video, phone or secure chat, usually within a day.
              </ThemedText>
              <Button variant="inverse" title="Book a consultation" icon="arrow-forward" onPress={() => go("/(tabs)/lawyers")} style={{ marginTop: Spacing.four - 4 }} />
            </>
          )}
        </View>
      </View>

      {/* Quick actions: one ruled strip */}
      <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.three }}>
        <View style={{ flexDirection: "row", borderWidth: 1, borderColor: theme.line, borderRadius: Radius.lg }}>
          {quick.map((a, i) => (
            <TouchableOpacity
              key={a.label}
              onPress={() => go(a.route)}
              activeOpacity={0.6}
              accessibilityLabel={a.label.replace("\n", " ")}
              style={{ flex: 1, alignItems: "center", paddingVertical: Spacing.three, borderLeftWidth: i === 0 ? 0 : 1, borderLeftColor: theme.line }}
            >
              <Ionicons name={a.icon} size={23} color={theme.text} />
              <ThemedText type="label" style={{ marginTop: Spacing.two, textAlign: "center", fontSize: 9.5, lineHeight: 12 }}>
                {a.label}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Practice areas */}
      <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.five }}>
        <SectionHeader index="01" title="Practice areas" action="All lawyers" onAction={() => go("/(tabs)/lawyers")} />
        <View style={{ flexDirection: "row", flexWrap: "wrap", marginHorizontal: -Spacing.one }}>
          {areaOrder.map((a) => (
            <View key={a} style={{ width: "50%", padding: Spacing.one }}>
              <TouchableOpacity
                onPress={() => goWith("/(tabs)/lawyers", { area: a })}
                activeOpacity={0.6}
                style={{ flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: theme.line, borderRadius: Radius.lg, padding: Spacing.three - 2 }}
              >
                <Ionicons name={areaMeta[a].icon} size={22} color={theme.text} />
                <ThemedText type="smallBold" style={{ marginLeft: Spacing.two + 2, flex: 1 }} numberOfLines={1}>
                  {areaMeta[a].short}
                </ThemedText>
                <Ionicons name="arrow-forward" size={13} color={theme.inkSoft} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </View>

      {/* Active matters */}
      <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.five }}>
        <SectionHeader index="02" title="Your matters" action={active.length ? "See all" : undefined} onAction={() => go("/(tabs)/cases")} />
        {active.length === 0 ? (
          <Card alt style={{ alignItems: "flex-start" }}>
            <ThemedText type="bold">No active cases</ThemedText>
            <ThemedText type="small" themeColor="textSecondary" style={{ marginTop: 4, marginBottom: Spacing.three, lineHeight: 20 }}>
              Open a case to share details and documents with a lawyer and follow progress here.
            </ThemedText>
            <Button small title="Open a case" onPress={() => go("/cases/new")} />
          </Card>
        ) : (
          <View style={{ gap: Spacing.two + 2 }}>
            {active.slice(0, 3).map((c) => {
              const lw = getLawyer(c.lawyerId);
              return (
                <Card key={c.id} onPress={() => go(`/cases/${c.id}`)}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <ThemedText type="label" themeColor="textSecondary">
                      {c.ref}
                    </ThemedText>
                    <Badge label={CASE_STAGES[c.stage]} />
                  </View>
                  <ThemedText type="big" style={{ marginTop: Spacing.two }} numberOfLines={1}>
                    {c.title}
                  </ThemedText>
                  <ThemedText type="caption" themeColor="textSecondary" style={{ marginTop: 2 }}>
                    {areaMeta[c.area].label}
                    {lw ? ` · ${lw.name}` : ""}
                  </ThemedText>
                  <View style={{ marginTop: Spacing.three }}>
                    <SegmentBar done={c.stage + 1} total={CASE_STAGES.length} />
                  </View>
                  {c.nextEvent && (
                    <View style={{ flexDirection: "row", alignItems: "center", marginTop: Spacing.three - 2 }}>
                      <Ionicons name="calendar-outline" size={14} color={theme.text} />
                      <ThemedText type="caption" style={{ marginLeft: 6, flex: 1, fontWeight: "600" }} numberOfLines={1}>
                        {shortDate(c.nextEvent.ts)} · {c.nextEvent.label}
                      </ThemedText>
                    </View>
                  )}
                </Card>
              );
            })}
          </View>
        )}
      </View>

      {/* Needs attention */}
      {needsSignature.length > 0 && (
        <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.five }}>
          <SectionHeader index="03" title="Needs your signature" action="Documents" onAction={() => go("/(tabs)/documents")} />
          <Card style={{ paddingVertical: Spacing.one }}>
            {needsSignature.map((d, i) => (
              <TouchableOpacity
                key={d.id}
                onPress={() => go(`/documents/${d.id}`)}
                activeOpacity={0.6}
                style={{ flexDirection: "row", alignItems: "center", paddingVertical: Spacing.three - 2, borderBottomWidth: i === needsSignature.length - 1 ? 0 : 1, borderBottomColor: theme.line }}
              >
                <IconBadge icon="create-outline" size={40} solid />
                <View style={{ flex: 1, marginLeft: Spacing.three }}>
                  <ThemedText type="smallBold" numberOfLines={1}>
                    {d.name}
                  </ThemedText>
                  <ThemedText type="caption" themeColor="textSecondary" style={{ marginTop: 2 }}>
                    {d.kind} · {shortDate(d.ts)}
                  </ThemedText>
                </View>
                <ThemedText type="label" style={{ textDecorationLine: "underline" }}>
                  Sign
                </ThemedText>
              </TouchableOpacity>
            ))}
          </Card>
        </View>
      )}

      {/* Top lawyers */}
      <View style={{ marginTop: Spacing.five }}>
        <View style={{ paddingHorizontal: Spacing.three }}>
          <SectionHeader index="04" title="Top-rated counsel" action="See all" onAction={() => go("/(tabs)/lawyers")} />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: Spacing.three, gap: Spacing.three - 4 }}>
          {topLawyers.map((l) => (
            <Card key={l.id} onPress={() => go(`/lawyers/${l.id}`)} style={{ width: 214 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
                <Avatar name={l.name} size={52} solid />
                {l.online ? <Badge label="Online" filled /> : <Badge label="Offline" muted />}
              </View>
              <ThemedText type="big" style={{ marginTop: Spacing.three }} numberOfLines={1}>
                {l.name}
              </ThemedText>
              <ThemedText type="caption" themeColor="textSecondary" style={{ marginTop: 2 }} numberOfLines={1}>
                {l.title} · {l.city}
              </ThemedText>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: Spacing.three, paddingTop: Spacing.two + 2, borderTopWidth: 1, borderTopColor: theme.line }}>
                <ThemedText type="smallBold">
                  ★ {l.rating.toFixed(1)} <ThemedText type="caption" themeColor="textSecondary">({l.reviews})</ThemedText>
                </ThemedText>
                <ThemedText type="smallBold">₦{(l.fee / 1000).toFixed(0)}K</ThemedText>
              </View>
            </Card>
          ))}
        </ScrollView>
      </View>

      {/* Urgent help */}
      <View style={{ paddingHorizontal: Spacing.three, marginTop: Spacing.five }}>
        <TouchableOpacity
          onPress={() => Linking.openURL(`tel:${Brand.supportPhone.replace(/\s/g, "")}`)}
          activeOpacity={0.8}
          style={{ flexDirection: "row", alignItems: "center", borderWidth: 1.5, borderColor: theme.text, borderRadius: Radius.lg, padding: Spacing.three }}
        >
          <IconBadge icon="call-outline" size={46} solid />
          <View style={{ flex: 1, marginLeft: Spacing.three }}>
            <ThemedText type="big" style={{ fontSize: 17 }}>
              Urgent matter?
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary" style={{ marginTop: 2 }}>
              Call our priority line for same-day help.
            </ThemedText>
          </View>
          <Ionicons name="arrow-forward" size={18} color={theme.text} />
        </TouchableOpacity>
        <Disclaimer text={Brand.notice} />
      </View>
    </Container>
  );
}
