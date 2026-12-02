import { Fonts, Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { Ionicons } from "@expo/vector-icons";
import { ComponentProps, ReactNode } from "react";
import { StyleProp, TouchableOpacity, View, ViewStyle } from "react-native";
import { ThemedText } from "./themed-text";

export type IconName = ComponentProps<typeof Ionicons>["name"];

/* ------------------------------ Card ------------------------------------ */
/** Flat bordered sheet. `alt` tints it grey; `ink` inverts it (black on light, white on dark). */
export function Card({
  children,
  style,
  alt = false,
  ink = false,
  onPress,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  alt?: boolean;
  ink?: boolean;
  onPress?: () => void;
}) {
  const theme = useTheme();
  const base: ViewStyle = {
    backgroundColor: ink ? theme.hero : alt ? theme.cardAlt : theme.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: ink ? theme.hero : theme.line,
    padding: Spacing.three,
  };
  if (onPress)
    return (
      <TouchableOpacity activeOpacity={0.75} onPress={onPress} style={[base, style]}>
        {children}
      </TouchableOpacity>
    );
  return <View style={[base, style]}>{children}</View>;
}

/* --------------------------- Ruled decoration --------------------------- */
/**
 * Faint vertical rules (like legal-pad margins) plus an oversized "§" on inverted surfaces.
 * Pure Views: no gradients or images needed.
 */
export function RuledDecor({ fixedColor, glyph = true }: { fixedColor?: string; glyph?: boolean }) {
  const theme = useTheme();
  const color = fixedColor ?? theme.heroLine;
  return (
    <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, overflow: "hidden" }}>
      {Array.from({ length: 22 }).map((_, i) => (
        <View key={i} style={{ position: "absolute", top: 0, bottom: 0, left: 18 + i * 28, width: 1, backgroundColor: color, opacity: 0.35 }} />
      ))}
      {glyph && (
        <ThemedText
          style={{
            position: "absolute",
            right: -14,
            top: -48,
            fontFamily: Fonts.serif,
            fontSize: 240,
            lineHeight: 260,
            fontWeight: "700",
            color,
            opacity: 0.5,
          }}
        >
          §
        </ThemedText>
      )}
    </View>
  );
}

/* ------------------------------ IconBadge ------------------------------- */
export function IconBadge({
  icon,
  size = 44,
  color,
  bg,
  round = false,
  solid = false,
}: {
  icon: IconName;
  size?: number;
  color?: string;
  bg?: string;
  round?: boolean;
  solid?: boolean;
}) {
  const theme = useTheme();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: round ? size / 2 : Radius.sm,
        backgroundColor: bg ?? (solid ? theme.cta : "transparent"),
        borderWidth: solid || bg ? 0 : 1,
        borderColor: theme.line,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Ionicons name={icon} size={size * 0.46} color={color ?? (solid ? theme.ctaText : theme.text)} />
    </View>
  );
}

/* -------------------------------- Chip ---------------------------------- */
export function Chip({
  label,
  selected,
  onPress,
  icon,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
}) {
  const theme = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: Spacing.three,
        height: 36,
        borderRadius: Radius.sm,
        backgroundColor: selected ? theme.cta : "transparent",
        borderWidth: 1,
        borderColor: selected ? theme.cta : theme.line,
      }}
    >
      {icon && <Ionicons name={icon} size={14} color={selected ? theme.ctaText : theme.textSecondary} style={{ marginRight: 6 }} />}
      <ThemedText type="smallBold" style={{ color: selected ? theme.ctaText : theme.text, fontSize: 13 }}>
        {label}
      </ThemedText>
    </TouchableOpacity>
  );
}

/* ------------------------------- Badge ---------------------------------- */
/** Mono status tag. `filled` = solid ink, otherwise outlined; `muted` = grey. */
export function Badge({ label, filled = false, muted = false, onHero = false }: { label: string; filled?: boolean; muted?: boolean; onHero?: boolean }) {
  const theme = useTheme();
  const fg = onHero ? theme.heroText : filled ? theme.ctaText : muted ? theme.textSecondary : theme.text;
  const bg = filled ? (onHero ? theme.heroChip : theme.cta) : "transparent";
  const border = onHero ? theme.heroLine : filled ? theme.cta : muted ? theme.line : theme.text;
  return (
    <View style={{ alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.sm, backgroundColor: bg, borderWidth: 1, borderColor: border }}>
      <ThemedText type="label" style={{ color: fg, fontSize: 9.5, lineHeight: 12 }}>
        {label}
      </ThemedText>
    </View>
  );
}

/* ---------------------------- ProgressBar ------------------------------- */
export function ProgressBar({ value, height = 4 }: { value: number; height?: number }) {
  const theme = useTheme();
  const pct = Math.max(0, Math.min(1, value));
  return (
    <View style={{ height, backgroundColor: theme.line }}>
      <View style={{ width: `${pct * 100}%`, height, backgroundColor: theme.text }} />
    </View>
  );
}

/** Segmented stage bar: `done` of `total` segments are filled. */
export function SegmentBar({ done, total, onHero = false }: { done: number; total: number; onHero?: boolean }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: "row", gap: 3 }}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            height: 4,
            backgroundColor: i < done ? (onHero ? theme.heroText : theme.text) : onHero ? theme.heroLine : theme.line,
          }}
        />
      ))}
    </View>
  );
}

/* ------------------------------- Toggle --------------------------------- */
export function Toggle({ value, onValueChange, label }: { value: boolean; onValueChange: (v: boolean) => void; label?: string }) {
  const theme = useTheme();
  return (
    <TouchableOpacity
      onPress={() => onValueChange(!value)}
      activeOpacity={0.9}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      style={{
        width: 48,
        height: 26,
        borderRadius: Radius.sm,
        borderWidth: 1.5,
        borderColor: value ? theme.cta : theme.controlOff,
        backgroundColor: value ? theme.cta : "transparent",
        paddingHorizontal: 3,
        justifyContent: "center",
        alignItems: value ? "flex-end" : "flex-start",
      }}
    >
      <View style={{ width: 16, height: 16, borderRadius: 1, backgroundColor: value ? theme.ctaText : theme.controlOff }} />
    </TouchableOpacity>
  );
}

/* --------------------------- SectionHeader ------------------------------ */
/** Newspaper-style section opener: heavy rule, serif title, mono action link. */
export function SectionHeader({ title, action, onAction, index }: { title: string; action?: string; onAction?: () => void; index?: string }) {
  const theme = useTheme();
  return (
    <View style={{ borderTopWidth: 2, borderTopColor: theme.text, paddingTop: Spacing.two + 2, marginBottom: Spacing.three }}>
      <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" }}>
        <View style={{ flexDirection: "row", alignItems: "baseline", flex: 1 }}>
          {index ? (
            <ThemedText type="label" themeColor="textSecondary" style={{ marginRight: Spacing.two }}>
              {index}
            </ThemedText>
          ) : null}
          <ThemedText type="big">{title}</ThemedText>
        </View>
        {action && (
          <TouchableOpacity onPress={onAction} hitSlop={10}>
            <ThemedText type="label" style={{ textDecorationLine: "underline" }}>
              {action}
            </ThemedText>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

/* ------------------------------- ListRow -------------------------------- */
export function ListRow({
  icon,
  title,
  subtitle,
  onPress,
  right,
  last = false,
  danger = false,
}: {
  icon: IconName;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  right?: ReactNode;
  last?: boolean;
  danger?: boolean;
}) {
  const theme = useTheme();
  return (
    <TouchableOpacity
      disabled={!onPress}
      onPress={onPress}
      activeOpacity={0.6}
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: Spacing.three - 2,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: theme.line,
      }}
    >
      <IconBadge icon={icon} size={40} />
      <View style={{ flex: 1, marginLeft: Spacing.three }}>
        <ThemedText type="smallBold" style={danger ? { textDecorationLine: "underline" } : undefined}>
          {title}
        </ThemedText>
        {subtitle ? (
          <ThemedText type="caption" themeColor="textSecondary" style={{ marginTop: 2 }}>
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      {right ?? (onPress ? <Ionicons name="arrow-forward" size={16} color={theme.inkSoft} /> : null)}
    </TouchableOpacity>
  );
}

/* --------------------------------- Row ---------------------------------- */
export function DetailRow({ label, value, last = false, bold = false }: { label: string; value: string; last?: boolean; bold?: boolean }) {
  const theme = useTheme();
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        paddingVertical: Spacing.three - 4,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: theme.line,
        gap: Spacing.three,
      }}
    >
      <ThemedText type="label" themeColor="textSecondary" style={{ paddingTop: 3 }}>
        {label}
      </ThemedText>
      <ThemedText type={bold ? "bold" : "smallBold"} style={{ flexShrink: 1, textAlign: "right" }}>
        {value}
      </ThemedText>
    </View>
  );
}

/* ------------------------------ EmptyState ------------------------------ */
export function EmptyState({ icon, title, text, children }: { icon: IconName; title: string; text?: string; children?: ReactNode }) {
  const theme = useTheme();
  return (
    <View
      style={{
        alignItems: "center",
        paddingVertical: Spacing.five,
        paddingHorizontal: Spacing.four,
        borderWidth: 1,
        borderStyle: "dashed",
        borderColor: theme.inkSoft,
        borderRadius: Radius.lg,
      }}
    >
      <IconBadge icon={icon} size={48} />
      <ThemedText type="big" style={{ marginTop: Spacing.three, textAlign: "center" }}>
        {title}
      </ThemedText>
      {text ? (
        <ThemedText type="small" themeColor="textSecondary" style={{ marginTop: Spacing.one + 2, textAlign: "center", lineHeight: 20 }}>
          {text}
        </ThemedText>
      ) : null}
      {children ? <View style={{ marginTop: Spacing.three, alignSelf: "stretch" }}>{children}</View> : null}
    </View>
  );
}

/* ------------------------------- Stat ----------------------------------- */
export function Stat({ value, label, onHero = false }: { value: string; label: string; onHero?: boolean }) {
  const theme = useTheme();
  return (
    <View style={{ flex: 1 }}>
      <ThemedText type="large" style={{ color: onHero ? theme.heroText : theme.text, fontSize: 26, lineHeight: 30 }}>
        {value}
      </ThemedText>
      <ThemedText type="label" style={{ color: onHero ? theme.heroMuted : theme.textSecondary, marginTop: 2, fontSize: 9.5 }}>
        {label}
      </ThemedText>
    </View>
  );
}

/** Disclaimer footer used on long screens. */
export function Disclaimer({ text }: { text: string }) {
  const theme = useTheme();
  return (
    <View style={{ borderTopWidth: 1, borderTopColor: theme.line, paddingTop: Spacing.three, marginTop: Spacing.five }}>
      <ThemedText type="caption" themeColor="inkSoft" style={{ lineHeight: 17 }}>
        {text}
      </ThemedText>
    </View>
  );
}
