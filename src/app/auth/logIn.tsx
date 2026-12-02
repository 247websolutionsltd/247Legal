import AuthShell from "@/components/auth-shell";
import Button from "@/components/button";
import Input from "@/components/custom-input";
import { ThemedText } from "@/components/themed-text";
import { Disclaimer } from "@/components/ui";
import { Brand } from "@/constants/brand";
import { Spacing } from "@/constants/theme";
import { useAuth } from "@/context/PageContext";
import { go } from "@/lib/nav";
import { useState } from "react";
import { TouchableOpacity, View } from "react-native";

export default function LogIn() {
  const { logInForm, updateLogInField, handleLogin, loading } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    if (!logInForm.email.trim() || !logInForm.password) {
      setError("Enter your email and password to continue.");
      return;
    }
    setError(null);
    handleLogin();
  };

  return (
    <AuthShell
      hero
      eyebrow="Sign in"
      title={"Welcome\nback."}
      subtitle="Sign in to follow your cases, sign documents and speak with your lawyer."
    >
      <Input
        label="Email"
        placeholder="you@example.com"
        autoCapitalize="none"
        keyboardType="email-address"
        value={logInForm.email}
        onChangeText={(t) => updateLogInField("email", t)}
      />
      <Input
        label="Password"
        placeholder="Enter your password"
        password
        value={logInForm.password}
        onChangeText={(t) => updateLogInField("password", t)}
        error={error}
      />
      <TouchableOpacity onPress={() => go("/auth/forgot")} style={{ alignSelf: "flex-start", paddingVertical: Spacing.two }}>
        <ThemedText type="label" style={{ textDecorationLine: "underline" }}>
          Forgot password?
        </ThemedText>
      </TouchableOpacity>

      <Button title="Sign in" icon="arrow-forward" onPress={submit} loading={loading} style={{ marginTop: Spacing.three }} />

      <View style={{ flex: 1, minHeight: Spacing.four }} />
      <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", marginTop: Spacing.three }}>
        <ThemedText type="small" themeColor="textSecondary">
          New to {Brand.name}?{" "}
        </ThemedText>
        <TouchableOpacity onPress={() => go("/auth/register")} hitSlop={8}>
          <ThemedText type="smallBold" style={{ textDecorationLine: "underline" }}>
            Create an account
          </ThemedText>
        </TouchableOpacity>
      </View>
      <Disclaimer text={Brand.notice} />
    </AuthShell>
  );
}
