import { Fonts, Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { Ionicons } from "@expo/vector-icons";
import { ComponentProps, ReactNode, useState } from "react";
import { TextInput, TextInputProps, TouchableOpacity, View } from "react-native";
import { ThemedText } from "./themed-text";

type IconName = ComponentProps<typeof Ionicons>["name"];

interface InputProps extends TextInputProps {
  label?: string;
  icon?: IconName;
  prefix?: string;
  password?: boolean;
  number?: boolean;
  /** Multi-line text area (drawn as a box instead of an underline). */
  desc?: boolean;
  error?: string | null;
  right?: ReactNode;
}

/**
 * Form-style field: a mono caption above a single ruled line that turns solid black on focus.
 * Text areas are boxed so the writing space reads clearly.
 */
export default function Input({
  label,
  icon,
  prefix,
  password,
  number = false,
  desc,
  error,
  right,
  style,
  onFocus,
  onBlur,
  ...rest
}: InputProps) {
  const theme = useTheme();
  const [show, setShow] = useState(false);
  const [focused, setFocused] = useState(false);
  const rule = error ? theme.text : focused ? theme.text : theme.line;

  return (
    <View style={{ paddingVertical: Spacing.two }}>
      {label ? (
        <ThemedText type="label" themeColor={focused ? "text" : "textSecondary"} style={{ marginBottom: Spacing.one }}>
          {label}
        </ThemedText>
      ) : null}
      <View
        style={{
          flexDirection: "row",
          alignItems: desc ? "flex-start" : "center",
          minHeight: desc ? 110 : 50,
          paddingHorizontal: desc ? Spacing.three : 0,
          borderRadius: desc ? Radius.sm : 0,
          borderWidth: desc ? 1.5 : 0,
          borderBottomWidth: desc ? 1.5 : focused || error ? 2 : 1.5,
          borderColor: rule,
        }}
      >
        {icon && <Ionicons name={icon} size={19} color={focused ? theme.text : theme.inkSoft} style={{ marginRight: Spacing.two + 2, marginTop: desc ? 16 : 0 }} />}
        {prefix && (
          <ThemedText type="bold" themeColor="textSecondary" style={{ marginRight: Spacing.one, marginTop: desc ? 14 : 0 }}>
            {prefix}
          </ThemedText>
        )}
        <TextInput
          {...rest}
          style={[
            {
              flex: 1,
              color: theme.text,
              fontSize: 16,
              paddingVertical: desc ? 14 : 0,
              height: desc ? undefined : 50,
              textAlignVertical: desc ? "top" : "center",
              ...(desc ? { minHeight: 106 } : {}),
              outlineStyle: "none",
            } as object,
            style,
          ]}
          secureTextEntry={password === true && !show}
          keyboardType={number ? "numeric" : rest.keyboardType ?? "default"}
          multiline={desc}
          placeholderTextColor={theme.inkSoft}
          selectionColor={theme.text}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
        />
        {password && (
          <TouchableOpacity onPress={() => setShow(!show)} hitSlop={10} accessibilityLabel={show ? "Hide password" : "Show password"}>
            <ThemedText type="label" themeColor="textSecondary" style={{ fontFamily: Fonts.mono }}>
              {show ? "Hide" : "Show"}
            </ThemedText>
          </TouchableOpacity>
        )}
        {right}
      </View>
      {error ? (
        <View style={{ flexDirection: "row", alignItems: "center", marginTop: Spacing.one + 2 }}>
          <Ionicons name="alert-circle" size={14} color={theme.text} />
          <ThemedText type="caption" style={{ marginLeft: 5, fontWeight: "600" }}>
            {error}
          </ThemedText>
        </View>
      ) : null}
    </View>
  );
}
