import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Image, KeyboardAvoidingView, Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { signUp } from "@/lib/auth-client";
import { C } from "@/components/ui";

function pwStrength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}

const STRENGTH_COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e"];
const STRENGTH_LABELS = ["Fraca", "Regular", "Boa", "Forte"];

export default function RegisterScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState("");

  const strength = pwStrength(password);
  const pwReqs = [
    { ok: password.length >= 8, text: "Mínimo 8 caracteres" },
    { ok: /[A-Z]/.test(password), text: "Letra maiúscula" },
    { ok: /[0-9]/.test(password), text: "Número" },
    { ok: /[^A-Za-z0-9]/.test(password), text: "Caractere especial" },
  ];

  async function handleRegister() {
    setError("");
    if (!name.trim()) { setError("Informe seu nome."); return; }
    if (!email.trim()) { setError("Informe seu e-mail."); return; }
    if (strength < 2) { setError("Escolha uma senha mais forte."); return; }
    if (password !== confirm) { setError("As senhas não coincidem."); return; }
    setLoading(true);
    try {
      const result = await signUp.email({ name: name.trim(), email: email.trim(), password });
      if (result?.error) {
        const msg = result.error.message ?? "";
        if (msg.toLowerCase().includes("already")) {
          setError("Este e-mail já está cadastrado. Tente fazer login.");
        } else {
          setError("Erro ao criar conta. Verifique os dados.");
        }
      } else {
        setEmailSent(email.trim());
      }
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  if (emailSent) {
    return (
      <View style={[styles.root, styles.centerContent]}>
        <LinearGradient colors={["rgba(234,88,12,0.18)", C.bg]} locations={[0, 1]} style={StyleSheet.absoluteFill} />
        <Text style={{ fontSize: 48 }}>📬</Text>
        <Text style={[styles.title, { marginTop: 16 }]}>Confirme seu e-mail</Text>
        <Text style={[styles.subtitle, { textAlign: "center" }]}>
          Enviamos um link para{"\n"}<Text style={{ color: C.brand }}>{emailSent}</Text>
          {"\n"}Clique nele para ativar sua conta.
        </Text>
        <TouchableOpacity onPress={() => router.replace("/(auth)/login")} style={{ marginTop: 32 }}>
          <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.submitBtn}>
            <Text style={styles.submitBtnText}>Ir para o login</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <LinearGradient colors={["rgba(234,88,12,0.18)", C.bg]} locations={[0, 1]} style={StyleSheet.absoluteFill} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.logoRow}>
          <View style={styles.logoBox}>
            <Image source={require("../../assets/logo.png")} style={styles.logoImg} resizeMode="cover" />
          </View>
          <Text style={styles.logoText}>NEXTRIGON</Text>
        </View>

        <Text style={styles.title}>Criar conta grátis</Text>
        <Text style={styles.subtitle}>Conecte-se com advogados de todo o Brasil.</Text>

        <Text style={styles.label}>Nome completo</Text>
        <TextInput style={styles.input} placeholder="Dr. João Silva" placeholderTextColor={C.dim} value={name} onChangeText={setName} autoCapitalize="words" />

        <Text style={[styles.label, { marginTop: 16 }]}>E-mail profissional</Text>
        <TextInput style={styles.input} placeholder="voce@escritorio.com.br" placeholderTextColor={C.dim} keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />

        <Text style={[styles.label, { marginTop: 16 }]}>Senha</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="Mínimo 8 caracteres"
            placeholderTextColor={C.dim}
            secureTextEntry={!showPw}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity onPress={() => setShowPw(v => !v)} style={styles.showBtn}>
            <Text style={styles.showBtnText}>{showPw ? "ocultar" : "mostrar"}</Text>
          </TouchableOpacity>
        </View>

        {password.length > 0 && (
          <View style={{ marginTop: 10 }}>
            <View style={styles.strengthBars}>
              {[0, 1, 2, 3].map(i => (
                <View
                  key={i}
                  style={[styles.strengthBar, { backgroundColor: i < strength ? STRENGTH_COLORS[strength - 1] : C.line }]}
                />
              ))}
            </View>
            {strength > 0 && <Text style={[styles.strengthLabel, { color: STRENGTH_COLORS[strength - 1] }]}>{STRENGTH_LABELS[strength - 1]}</Text>}
            <View style={{ marginTop: 8, gap: 4 }}>
              {pwReqs.map((r) => (
                <Text key={r.text} style={[styles.reqText, { color: r.ok ? C.success : C.dim }]}>
                  {r.ok ? "✓ " : "· "}{r.text}
                </Text>
              ))}
            </View>
          </View>
        )}

        <Text style={[styles.label, { marginTop: 16 }]}>Confirmar senha</Text>
        <TextInput
          style={styles.input}
          placeholder="Repita a senha"
          placeholderTextColor={C.dim}
          secureTextEntry
          value={confirm}
          onChangeText={setConfirm}
        />
        {confirm.length > 0 && (
          <Text style={{ fontSize: 11, color: confirm === password ? C.success : C.danger, marginTop: 4 }}>
            {confirm === password ? "✓ Senhas coincidem" : "Senhas não coincidem"}
          </Text>
        )}

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠ {error}</Text>
          </View>
        ) : null}

        <TouchableOpacity onPress={handleRegister} disabled={loading} activeOpacity={0.85} style={{ marginTop: 20 }}>
          <LinearGradient colors={["#fb923c", "#ea580c"]} style={[styles.submitBtn, loading && { opacity: 0.5 }]}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>Criar conta</Text>}
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 16, alignItems: "center" }}>
          <Text style={{ color: C.muted, fontSize: 14 }}>Já tenho conta · <Text style={{ color: C.brand }}>Entrar</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  centerContent: { alignItems: "center", justifyContent: "center", padding: 32 },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingVertical: 40 },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 28 },
  logoBox: { width: 44, height: 44, borderRadius: 14, overflow: "hidden", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)" },
  logoImg: { width: "100%", height: "100%" },
  logoText: { fontSize: 22, fontWeight: "900", color: C.ink, letterSpacing: 2 },
  title: { fontSize: 26, fontWeight: "700", color: C.ink, marginBottom: 6 },
  subtitle: { fontSize: 14, color: C.muted, marginBottom: 20 },
  label: { fontSize: 12, fontWeight: "700", color: C.muted, marginBottom: 6 },
  input: {
    backgroundColor: "rgba(255,255,255,0.045)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: C.ink,
    fontSize: 14,
  },
  inputRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  showBtn: { paddingHorizontal: 8 },
  showBtnText: { fontSize: 11, color: C.dim, fontWeight: "500" },
  strengthBars: { flexDirection: "row", gap: 4, marginBottom: 4 },
  strengthBar: { flex: 1, height: 4, borderRadius: 4 },
  strengthLabel: { fontSize: 11, fontWeight: "600", marginBottom: 4 },
  reqText: { fontSize: 11 },
  errorBox: { backgroundColor: "rgba(251,91,107,0.10)", borderRadius: 16, padding: 12, marginTop: 12 },
  errorText: { color: C.danger, fontSize: 12, fontWeight: "500" },
  submitBtn: { borderRadius: 16, paddingVertical: 16, alignItems: "center" },
  submitBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
