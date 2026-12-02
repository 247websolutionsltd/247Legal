import { StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?:
    | 'default'
    | 'display'
    | 'title'
    | 'subtitle'
    | 'large'
    | 'big'
    | 'bold'
    | 'mid'
    | 'small'
    | 'smallBold'
    | 'caption'
    | 'label'
    | 'amount';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();
  return <Text style={[{ color: theme[themeColor ?? 'text'] }, styles[type], style]} {...rest} />;
}

/** Headlines are serif (the "brief" look); UI text is sans; small caps labels are mono. */
const styles = StyleSheet.create({
  default: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  display: { fontFamily: Fonts.serif, fontSize: 42, lineHeight: 46, fontWeight: '700', letterSpacing: -1 },
  title: { fontFamily: Fonts.serif, fontSize: 31, lineHeight: 37, fontWeight: '700', letterSpacing: -0.6 },
  subtitle: { fontFamily: Fonts.serif, fontSize: 24, lineHeight: 30, fontWeight: '700', letterSpacing: -0.3 },
  large: { fontFamily: Fonts.serif, fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.4 },
  big: { fontFamily: Fonts.serif, fontSize: 20, lineHeight: 26, fontWeight: '700', letterSpacing: -0.2 },
  bold: { fontSize: 16, lineHeight: 22, fontWeight: '700' },
  mid: { fontSize: 15, lineHeight: 22, fontWeight: '500' },
  small: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  smallBold: { fontSize: 14, lineHeight: 20, fontWeight: '700' },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  label: {
    fontFamily: Fonts.mono,
    fontSize: 10.5,
    lineHeight: 14,
    fontWeight: '600',
    letterSpacing: 1.3,
    textTransform: 'uppercase',
  },
  amount: { fontSize: 16, lineHeight: 22, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
