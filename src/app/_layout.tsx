import { Colors } from '@/constants/theme';
import { AppThemeProvider, AuthProvider, useAppTheme, useAuth } from '@/context/PageContext';
import { LegalProvider } from '@/context/LegalContext';
import { PracticeProvider } from '@/context/PracticeContext';
import { goReplace } from '@/lib/nav';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { StatusBar } from 'react-native';

/** Signed-out users (or an expired session) can only see the splash, onboarding and auth screens. */
function useAuthGuard() {
  const { authReady, uid, profileReady, owner } = useAuth();
  const segments = useSegments();
  const root = segments[0] as string | undefined;

  useEffect(() => {
    if (!authReady || uid) return;
    const isPublic = !root || root === 'onboard' || root === 'auth';
    if (!isPublic) goReplace('/auth/logIn');
  }, [authReady, uid, root]);

  // Each role has its own home: clients get the find-a-lawyer app, lawyers the practice workspace.
  useEffect(() => {
    if (!uid || !profileReady) return;
    if (owner.role === 'lawyer' && root === '(tabs)') goReplace('/(practice)/dashboard');
    if (owner.role === 'client' && root === '(practice)') goReplace('/(tabs)/home');
  }, [uid, profileReady, owner.role, root]);
}

function Shell() {
  useAuthGuard();
  const { themeMode } = useAppTheme();
  const c = Colors[themeMode];
  const base = themeMode === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      background: c.background,
      card: c.card,
      text: c.text,
      border: c.line,
      primary: c.accent,
    },
  };

  return (
    <ThemeProvider value={navTheme}>
      <StatusBar barStyle={themeMode === 'dark' ? 'light-content' : 'dark-content'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: c.background },
          animation: 'slide_from_right',
        }}
      />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    // Docket opens in light mode (white paper, black ink); users can switch in Profile > Appearance.
    <AppThemeProvider initialTheme="light">
      <AuthProvider>
        <LegalProvider>
          <PracticeProvider>
            <Shell />
          </PracticeProvider>
        </LegalProvider>
      </AuthProvider>
    </AppThemeProvider>
  );
}
