import Button from "@/components/button";
import Container from "@/components/custom-container";
import Input from "@/components/custom-input";
import Header from "@/components/header";
import { Chip } from "@/components/ui";
import { Spacing } from "@/constants/theme";
import { usePractice } from "@/context/PracticeContext";
import { goReplace } from "@/lib/nav";
import { useState } from "react";
import { View } from "react-native";

export default function NewClient() {
  const { addClient } = usePractice();
  const [type, setType] = useState<"individual" | "business">("individual");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    if (name.trim().length < 2) return setError("Enter the client's name.");
    if (!phone.trim() && !email.trim()) return setError("Add a phone number or an email address.");
    if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) return setError("That email address doesn't look right.");
    setError(null);
    const c = addClient({ type, name, email: email.trim(), phone: phone.trim(), address: address.trim() || undefined, notes: notes.trim() || undefined });
    goReplace(`/client/${c.id}`);
  };

  return (
    <Container edges={["top", "bottom"]}>
      <Header title="Add client" />
      <View style={{ paddingHorizontal: Spacing.three }}>
        <View style={{ flexDirection: "row", gap: Spacing.two, marginBottom: Spacing.two }}>
          <Chip label="Individual" icon="person-outline" selected={type === "individual"} onPress={() => setType("individual")} />
          <Chip label="Business" icon="business-outline" selected={type === "business"} onPress={() => setType("business")} />
        </View>
        <Input label={type === "business" ? "Company name" : "Full name"} placeholder={type === "business" ? "e.g. Bright Harvest Foods Ltd" : "As it appears on their ID"} value={name} onChangeText={setName} />
        <Input label="Phone" placeholder="0803 000 0000" number value={phone} onChangeText={setPhone} />
        <Input label="Email" placeholder="client@example.com" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <Input label="Address" placeholder="Street, city" value={address} onChangeText={setAddress} />
        <Input desc label="Notes" placeholder="Preferences, contacts, anything useful." value={notes} onChangeText={setNotes} error={error} />
        <Button title="Save client" icon="arrow-forward" onPress={save} style={{ marginTop: Spacing.four }} />
      </View>
    </Container>
  );
}
