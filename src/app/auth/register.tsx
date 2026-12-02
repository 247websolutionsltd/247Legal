import AuthShell from "@/components/auth-shell";
import Button from "@/components/button";
import Input from "@/components/custom-input";
import { ThemedText } from "@/components/themed-text";
import { Brand } from "@/constants/brand";
import { Radius, Spacing } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/PageContext";
import { useTheme } from "@/hooks/use-theme";
import { go, goReplace } from "@/lib/nav";
import { router } from "expo-router";
import { useState } from "react";
import { TouchableOpacity, View } from "react-native";

export default function Register() {
  const theme = useTheme();
  const { registerForm: f, updateRegisterField, handleSignup, loading } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!f.name.trim() || !f.phone.trim() || !f.email.trim() || !f.password) {
      setError("Please fill in every field.");
      return;
    }
    if (f.role === "lawyer" && !f.barNo.trim()) {
      setError("Enter your Supreme Court number (SCN) so we can verify you.");
      return;
    }
    if (f.password.length < 8) {
      setError("Use at least 8 characters for your password.");
      return;
    }
    if (f.password !== f.confirm) {
      setError("Your passwords don't match.");
      return;
    }
    setError(null);
    await handleSignup();
  };

  return (
    <AuthShell
      eyebrow={f.role === "lawyer" ? "New lawyer" : "New client"}
      title={"Open your\nfile."}
      subtitle="Free to join. Takes about two minutes."
      onBack={() => (router.canGoBack() ? router.back() : goReplace("/auth/logIn"))}
    >
      <ThemedText type="label" themeColor="textSecondary" style={{ marginTop: Spacing.two, marginBottom: Spacing.two }}>
        I am joining as
      </ThemedText>
      <View style={{ flexDirection: "row", gap: Spacing.two, marginBottom: Spacing.two }}>
        {(
          [
            { key: "client", title: "A client", text: "Find and consult lawyers", icon: "person-outline" },
            { key: "lawyer", title: "A lawyer", text: "Run my practice", icon: "briefcase-outline" },
          ] as const
        ).map((o) => {
          const on = f.role === o.key;
          return (
            <TouchableOpacity
              key={o.key}
              onPress={() => updateRegisterField("role", o.key)}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              style={{ flex: 1, padding: Spacing.three - 2, borderRadius: Radius.sm, borderWidth: on ? 2 : 1, borderColor: on ? theme.text : theme.line, backgroundColor: on ? theme.accentSurface : "transparent" }}
            >
              <Ionicons name={o.icon} size={22} color={theme.text} />
              <ThemedText type="smallBold" style={{ marginTop: Spacing.two }}>{o.title}</ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">{o.text}</ThemedText>
            </TouchableOpacity>
          );
        })}
      </View>

      <Input label="Full name" placeholder="As it appears on your ID" value={f.name} onChangeText={(t) => updateRegisterField("name", t)} />
      <Input label="Phone number" placeholder="0803 000 0000" number value={f.phone} onChangeText={(t) => updateRegisterField("phone", t)} />
      {f.role === "lawyer" && <Input label="Supreme Court number (SCN)" placeholder="e.g. SCN/12345" autoCapitalize="characters" value={f.barNo} onChangeText={(t) => updateRegisterField("barNo", t)} />}
      <Input label="Email" placeholder="you@example.com" autoCapitalize="none" keyboardType="email-address" value={f.email} onChangeText={(t) => updateRegisterField("email", t)} />
      <Input label="Password" placeholder="At least 8 characters" password value={f.password} onChangeText={(t) => updateRegisterField("password", t)} />
      <Input label="Confirm password" placeholder="Repeat your password" password value={f.confirm} onChangeText={(t) => updateRegisterField("confirm", t)} error={error} />

      <ThemedText type="caption" themeColor="textSecondary" style={{ marginTop: Spacing.two, lineHeight: 18 }}>
        By continuing you agree to {Brand.name}&apos;s Terms of Service and{" "}
        <ThemedText type="caption" style={{ textDecorationLine: "underline", fontWeight: "700" }} onPress={() => go("/account/privacy-policy")}>
          Privacy Policy
        </ThemedText>
        . Your conversations with lawyers are confidential.
      </ThemedText>

      <Button title="Create account" icon="arrow-forward" onPress={submit} loading={loading} style={{ marginTop: Spacing.four }} />


      <View style={{ flexDirection: "row", justifyContent: "center", marginTop: Spacing.four }}>
        <ThemedText type="small" themeColor="textSecondary">
          Already a client?{" "}
        </ThemedText>
        <TouchableOpacity onPress={() => goReplace("/auth/logIn")} hitSlop={8}>
          <ThemedText type="smallBold" style={{ textDecorationLine: "underline" }}>
            Sign in
          </ThemedText>
        </TouchableOpacity>
      </View>
    </AuthShell>
  );
}
