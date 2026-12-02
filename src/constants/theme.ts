/**
 * Docket design tokens.
 *
 * Strictly black & white (neutral greys only). The look is "legal brief":
 * serif headlines, monospaced small-caps labels, hairline rules and square corners.
 * Light mode is white paper with black ink; dark mode is true black with white ink.
 * "Hero" surfaces invert the page (black on light, white on dark) for emphasis.
 */
import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  // Static values for screens that are always black (splash, onboarding)
  black: '#000000',
  white: '#FFFFFF',
  onBlackMuted: 'rgba(255,255,255,0.62)',
  onBlackLine: 'rgba(255,255,255,0.2)',

  light: {
    text: '#0A0A0A',
    textSecondary: '#5C5C5C',
    background: '#FFFFFF',
    paper: '#F5F5F5',
    card: '#FFFFFF',
    cardAlt: '#F4F4F4',
    backgroundElement: '#F4F4F4',
    backgroundSelected: '#E7E7E7',
    line: '#DCDCDC',
    tint: '#F4F4F4',
    inkSoft: '#8A8A8A',
    accent: '#0A0A0A',
    accentSurface: '#F2F2F2',
    accentText: '#0A0A0A',
    cta: '#0A0A0A',
    ctaText: '#FFFFFF',
    controlOff: '#CFCFCF',
    controlThumb: '#FFFFFF',
    danger: '#0A0A0A',
    success: '#0A0A0A',
    warning: '#0A0A0A',
    overlay: 'rgba(0,0,0,0.55)',
    // inverted "hero" surface
    hero: '#0A0A0A',
    heroText: '#FFFFFF',
    heroMuted: 'rgba(255,255,255,0.64)',
    heroLine: 'rgba(255,255,255,0.2)',
    heroChip: 'rgba(255,255,255,0.1)',
  },
  dark: {
    text: '#F5F5F5',
    textSecondary: '#A3A3A3',
    background: '#000000',
    paper: '#0A0A0A',
    card: '#0D0D0D',
    cardAlt: '#161616',
    backgroundElement: '#161616',
    backgroundSelected: '#222222',
    line: '#2A2A2A',
    tint: '#161616',
    inkSoft: '#707070',
    accent: '#FFFFFF',
    accentSurface: '#1A1A1A',
    accentText: '#FFFFFF',
    cta: '#FFFFFF',
    ctaText: '#000000',
    controlOff: '#3A3A3A',
    controlThumb: '#FFFFFF',
    danger: '#F5F5F5',
    success: '#F5F5F5',
    warning: '#F5F5F5',
    overlay: 'rgba(0,0,0,0.7)',
    hero: '#FFFFFF',
    heroText: '#000000',
    heroMuted: 'rgba(0,0,0,0.6)',
    heroLine: 'rgba(0,0,0,0.2)',
    heroChip: 'rgba(0,0,0,0.08)',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;
export type AppColors = typeof Colors.light | typeof Colors.dark;

export const Fonts = {
  serif: Platform.select({
    ios: 'Georgia',
    android: 'serif',
    default: "Georgia, 'Times New Roman', serif",
  }) as string,
  mono: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    default: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  }) as string,
};

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

/** Square, document-like corners. `pill` is only for dots and avatars. */
export const Radius = {
  sm: 2,
  md: 3,
  lg: 4,
  xl: 6,
  pill: 999,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

/** Extra bottom padding for tab screens (the tab bar is in normal layout flow). */
export const TabBarSpace = 24;
