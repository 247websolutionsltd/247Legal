import { Colors, Fonts, Radius, Spacing } from "@/constants/theme";
import { Slide } from "@/data/onboardData";
import { Ionicons } from "@expo/vector-icons";
import { Dimensions, View } from "react-native";
import { ThemedText } from "./themed-text";

const { width } = Dimensions.get("window");
const W = Colors.white;
const MUTED = Colors.onBlackMuted;
const LINE = Colors.onBlackLine;

const frame = { borderWidth: 1, borderColor: LINE, borderRadius: Radius.lg } as const;
const mono = { fontFamily: Fonts.mono, fontSize: 10, letterSpacing: 1.2, textTransform: "uppercase" } as const;

/** Wireframe-style product previews drawn with plain Views (white line art on black). */
function Preview({ kind }: { kind: Slide["kind"] }) {
  return (
    <View style={{ height: 290, justifyContent: "center" }}>
      {kind === "find" && (
        <View>
          <View style={[frame, { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, height: 44, marginBottom: 12 }]}>
            <Ionicons name="search-outline" size={17} color={MUTED} />
            <ThemedText style={{ color: MUTED, marginLeft: 10, fontSize: 14 }}>Property lawyer in Lagos</ThemedText>
          </View>
          <View style={[frame, { padding: 16, backgroundColor: "rgba(255,255,255,0.04)" }]}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View style={{ width: 54, height: 54, borderRadius: Radius.sm, backgroundColor: W, alignItems: "center", justifyContent: "center" }}>
                <ThemedText style={{ color: Colors.black, fontFamily: Fonts.serif, fontSize: 21, fontWeight: "700" }}>AO</ThemedText>
              </View>
              <View style={{ marginLeft: 14, flex: 1 }}>
                <ThemedText style={{ color: W, fontFamily: Fonts.serif, fontSize: 18, fontWeight: "700" }}>Adaeze Okonkwo</ThemedText>
                <ThemedText style={{ color: MUTED, fontSize: 12, marginTop: 2 }}>Senior Partner · Property & Family</ThemedText>
              </View>
            </View>
            <View style={{ flexDirection: "row", marginTop: 16, borderTopWidth: 1, borderTopColor: LINE, paddingTop: 12, justifyContent: "space-between" }}>
              <ThemedText style={{ color: W, fontSize: 13, fontWeight: "700" }}>★ 4.9 <ThemedText style={{ color: MUTED, fontSize: 12 }}>(214)</ThemedText></ThemedText>
              <ThemedText style={{ color: W, fontSize: 13, fontWeight: "700" }}>₦35,000</ThemedText>
              <ThemedText style={[mono, { color: W, borderWidth: 1, borderColor: W, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 2 }]}>Online</ThemedText>
            </View>
          </View>
          <View style={[frame, { padding: 12, marginTop: 12, flexDirection: "row", alignItems: "center", opacity: 0.55 }]}>
            <View style={{ width: 36, height: 36, borderRadius: 2, borderWidth: 1, borderColor: LINE }} />
            <View style={{ marginLeft: 12 }}>
              <View style={{ width: 120, height: 8, backgroundColor: LINE }} />
              <View style={{ width: 80, height: 6, backgroundColor: LINE, marginTop: 8 }} />
            </View>
          </View>
        </View>
      )}

      {kind === "book" && (
        <View>
          <ThemedText style={[mono, { color: MUTED, marginBottom: 10 }]}>Choose a day</ThemedText>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {[
              ["MON", "02"],
              ["TUE", "03"],
              ["WED", "04"],
              ["THU", "05"],
              ["FRI", "06"],
            ].map(([d, n], i) => (
              <View
                key={d}
                style={{
                  flex: 1,
                  alignItems: "center",
                  paddingVertical: 12,
                  borderRadius: Radius.sm,
                  borderWidth: 1,
                  borderColor: i === 1 ? W : LINE,
                  backgroundColor: i === 1 ? W : "transparent",
                }}
              >
                <ThemedText style={[mono, { color: i === 1 ? Colors.black : MUTED, fontSize: 9 }]}>{d}</ThemedText>
                <ThemedText style={{ color: i === 1 ? Colors.black : W, fontFamily: Fonts.serif, fontSize: 22, fontWeight: "700", marginTop: 2 }}>{n}</ThemedText>
              </View>
            ))}
          </View>
          <ThemedText style={[mono, { color: MUTED, marginTop: 22, marginBottom: 10 }]}>Choose a time</ThemedText>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {["09:00", "10:30", "12:00", "14:00", "15:30", "17:00"].map((t, i) => (
              <View
                key={t}
                style={{
                  width: (width - Spacing.four * 2 - 16) / 3,
                  paddingVertical: 11,
                  alignItems: "center",
                  borderRadius: Radius.sm,
                  borderWidth: 1,
                  borderColor: i === 1 ? W : LINE,
                  backgroundColor: i === 1 ? W : "transparent",
                  opacity: i === 3 ? 0.35 : 1,
                }}
              >
                <ThemedText style={{ color: i === 1 ? Colors.black : W, fontSize: 14, fontWeight: "700", textDecorationLine: i === 3 ? "line-through" : "none" }}>{t}</ThemedText>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: "row", gap: 8, marginTop: 16 }}>
            {(["videocam-outline", "call-outline", "chatbubble-ellipses-outline"] as const).map((n, i) => (
              <View key={n} style={{ width: 44, height: 40, borderRadius: Radius.sm, borderWidth: 1, borderColor: i === 0 ? W : LINE, alignItems: "center", justifyContent: "center" }}>
                <Ionicons name={n} size={18} color={i === 0 ? W : MUTED} />
              </View>
            ))}
          </View>
        </View>
      )}

      {kind === "track" && (
        <View style={[frame, { padding: 16, backgroundColor: "rgba(255,255,255,0.04)" }]}>
          <ThemedText style={[mono, { color: MUTED }]}>DKT-2026-4127</ThemedText>
          <ThemedText style={{ color: W, fontFamily: Fonts.serif, fontSize: 20, fontWeight: "700", marginTop: 4 }}>Lekki plot dispute</ThemedText>
          <View style={{ flexDirection: "row", gap: 3, marginTop: 14 }}>
            {[1, 1, 1, 1, 0, 0].map((on, i) => (
              <View key={i} style={{ flex: 1, height: 4, backgroundColor: on ? W : LINE }} />
            ))}
          </View>
          <ThemedText style={[mono, { color: MUTED, marginTop: 8 }]}>Stage 4 of 6 · Discovery</ThemedText>
          <View style={{ marginTop: 16, borderTopWidth: 1, borderTopColor: LINE }}>
            {[
              ["Defence documents received", "2 days ago"],
              ["Discovery opened", "19 days ago"],
            ].map(([t, d]) => (
              <View key={t} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: LINE }}>
                <Ionicons name="checkmark" size={15} color={W} />
                <ThemedText style={{ color: W, fontSize: 13, fontWeight: "600", marginLeft: 10, flex: 1 }}>{t}</ThemedText>
                <ThemedText style={{ color: MUTED, fontSize: 11 }}>{d}</ThemedText>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", marginTop: 14 }}>
            <Ionicons name="create-outline" size={16} color={W} />
            <ThemedText style={{ color: W, fontSize: 13, marginLeft: 8, textDecorationLine: "underline" }}>1 document needs your signature</ThemedText>
          </View>
        </View>
      )}
    </View>
  );
}

export default function OnboardingItem({ item, index }: { item: Slide; index: number }) {
  return (
    <View style={{ width, paddingHorizontal: Spacing.four, paddingTop: Spacing.four }}>
      <Preview kind={item.kind} />
      <View style={{ marginTop: Spacing.four }}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <ThemedText style={[mono, { color: W }]}>{String(index + 1).padStart(2, "0")}</ThemedText>
          <View style={{ height: 1, width: 28, backgroundColor: LINE, marginHorizontal: 10 }} />
          <ThemedText style={[mono, { color: MUTED }]}>{item.eyebrow}</ThemedText>
        </View>
        <ThemedText type="title" style={{ color: W, marginTop: Spacing.three }}>
          {item.title}
        </ThemedText>
        <ThemedText style={{ color: MUTED, marginTop: Spacing.three, lineHeight: 24 }}>{item.description}</ThemedText>
      </View>
    </View>
  );
}
