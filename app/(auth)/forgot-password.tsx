import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { requestPasswordReset } from "@/lib/auth-client";
import { C } from "@/components/ui";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    if (!email.trim()) { setError("Informe seu e-mail."); return; }
    setLoading(true);
    setError("");
    try {
      await requestPasswordReset(email.trim());
      setSent(true);
    } catch {
      setError("Não foi possível enviar o e-mail. Verifique o endereço.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <LinearGradient colors={["rgba(234,88,12,0.18)", C.bg]} locations={[0, 1]} style={StyleSheet.absoluteFill} />

      {sent ? (
        <View style={styles.center}>
          <Text style={{ fontSize: 48 }}>📬</Text>
          <Text style={styles.title}>E-mail enviado!</Text>
          <Text style={styles.subtitle}>
            Verifique sua caixa de entrada em{"\n"}
            <Text style={{ color: C.brand }}>{email}</Text>
          </Text>
          <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 32 }}>
            <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.btn}>
              <Text style={styles.btnText}>Voltar ao login</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.center}>
          <Text style={styles.title}>Esqueceu a senha?</Text>
          <Text style={styles.subtitle}>Informe seu e-mail e enviaremos um link para redefinir sua senha.</Text>

          <TextInput
            style={styles.input}
            placeholder="voce@escritorio.com.br"
            placeholderTextColor={C.dim}
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>⚠ {error}</Text>
            </View>
          ) : null}

          <TouchableOpacity onPress={handleSubmit} disabled={loading || !email.trim()} activeOpacity={0.85} style={{ marginTop: 16, width: "100%" }}>
            <LinearGradient colors={["#fb923c", "#ea580c"]} style={[styles.btn, (!email.trim() || loading) && { opacity: 0.4 }]}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Enviar link</Text>}
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 16 }}>
            <Text style={{ color: C.muted, fontSize: 14 }}>← Voltar ao login</Text>
          </TouchableOpacity>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 28 },
  title: { fontSize: 26, fontWeight: "700", color: C.ink, marginTop: 16, marginBottom: 8, textAlign: "center" },
  subtitle: { fontSize: 14, color: C.muted, textAlign: "center", lineHeight: 22, marginBottom: 24 },
  input: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.045)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: C.ink,
    fontSize: 14,
  },
  errorBox: { backgroundColor: "rgba(251,91,107,0.10)", borderRadius: 16, padding: 12, marginTop: 12, width: "100%" },
  errorText: { color: C.danger, fontSize: 12, fontWeight: "500" },
  btn: { borderRadius: 16, paddingVertical: 16, alignItems: "center", width: "100%" },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
