import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Image, KeyboardAvoidingView, Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import * as SecureStore from "expo-secure-store";
import { signIn } from "@/lib/auth-client";
import { C } from "@/components/ui";

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleGoogleLogin() {
    setGoogleLoading(true);
    try {
      const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "";
      // Open the backend OAuth entry point in the browser.
      // It redirects to Google → user logs in → comes back to nextrigon://auth?token=xxx
      const result = await WebBrowser.openAuthSessionAsync(
        `${API_URL}/api/auth/mobile-google`,
        "nextrigon://auth"
      );
      if (result.type === "success" && result.url) {
        const params = new URL(result.url).searchParams;
        const token = params.get("token");
        if (token) {
          await SecureStore.setItemAsync("better-auth.session_token", token);
          router.replace("/(app)/match");
        } else {
          setError("Não foi possível autenticar com Google. Tente novamente.");
        }
      }
    } catch {
      setError("Erro ao conectar com Google. Tente novamente.");
    } finally {
      setGoogleLoading(false);
    }
  }

  async function handleLogin() {
    setError("");
    if (!email.trim()) { setError("Informe seu e-mail."); return; }
    if (!password || password.length < 8) { setError("Senha deve ter pelo menos 8 caracteres."); return; }
    setLoading(true);
    try {
      const result = await signIn.email({ email: email.trim(), password });
      if (result?.error) {
        const msg = result.error.message ?? "";
        const code = (result.error as { code?: string }).code ?? "";
        if (msg.toLowerCase().includes("too many")) {
          setError("Muitas tentativas. Aguarde e tente novamente.");
        } else if (code === "EMAIL_NOT_VERIFIED" || msg.toLowerCase().includes("not verified")) {
          setError("E-mail não confirmado. Verifique sua caixa de entrada.");
        } else {
          setError("E-mail ou senha incorretos.");
        }
      } else {
        router.replace("/(app)/match");
      }
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  const canSubmit = email.trim().length > 0 && password.length >= 8;

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <LinearGradient
        colors={["rgba(234,88,12,0.18)", "rgba(50,86,168,0.10)", C.bg]}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
      />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Logo */}
        <View style={styles.logoRow}>
          <View style={styles.logoBox}>
            <Image source={require("../../assets/logo.png")} style={styles.logoImg} resizeMode="cover" />
          </View>
          <Text style={styles.logoText}>NEXTRIGON</Text>
        </View>

        <Text style={styles.title}>Bem-vindo de volta</Text>
        <Text style={styles.subtitle}>Entre com sua conta para continuar.</Text>

        {/* Email */}
        <Text style={styles.label}>E-mail profissional</Text>
        <TextInput
          style={styles.input}
          placeholder="voce@escritorio.com.br"
          placeholderTextColor={C.dim}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          value={email}
          onChangeText={setEmail}
        />

        {/* Password */}
        <View style={styles.labelRow}>
          <Text style={styles.label}>Senha</Text>
          <TouchableOpacity onPress={() => router.push("/(auth)/forgot-password")}>
            <Text style={styles.forgotLink}>Esqueci minha senha</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.inputRow}>
          <TextInput
            style={[styles.input, { flex: 1, marginBottom: 0 }]}
            placeholder="Mínimo 8 caracteres"
            placeholderTextColor={C.dim}
            secureTextEntry={!showPw}
            autoComplete="password"
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity onPress={() => setShowPw(v => !v)} style={styles.showBtn}>
            <Text style={styles.showBtnText}>{showPw ? "ocultar" : "mostrar"}</Text>
          </TouchableOpacity>
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠ {error}</Text>
          </View>
        ) : null}

        {/* Submit */}
        <TouchableOpacity
          onPress={handleLogin}
          disabled={!canSubmit || loading}
          activeOpacity={0.85}
          style={{ marginTop: 8 }}
        >
          <LinearGradient
            colors={["#fb923c", "#ea580c"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.submitBtn, (!canSubmit || loading) && { opacity: 0.4 }]}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.submitBtnText}>Entrar</Text>
            }
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>ou</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Google Sign-In */}
        <TouchableOpacity
          onPress={handleGoogleLogin}
          disabled={googleLoading}
          style={[styles.googleBtn, googleLoading && { opacity: 0.5 }]}
          activeOpacity={0.85}
        >
          {googleLoading ? (
            <ActivityIndicator color={C.ink} size="small" />
          ) : (
            <>
              <Text style={styles.googleIcon}>G</Text>
              <Text style={styles.googleBtnText}>Continuar com Google</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={[styles.dividerRow, { marginTop: 12 }]}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>novo por aqui?</Text>
          <View style={styles.dividerLine} />
        </View>

        <TouchableOpacity
          onPress={() => router.push("/(auth)/register")}
          style={styles.registerBtn}
          activeOpacity={0.75}
        >
          <Text style={styles.registerBtnText}>Criar conta grátis</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          Colaboração entre advogados · dentro das regras da OAB{"\n"}
          Seus dados são protegidos pela LGPD
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingVertical: 40 },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 32 },
  logoBox: { width: 44, height: 44, borderRadius: 14, overflow: "hidden", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)" },
  logoImg: { width: "100%", height: "100%" },
  logoText: { fontSize: 22, fontWeight: "900", color: C.ink, letterSpacing: 2 },
  title: { fontSize: 26, fontWeight: "700", color: C.ink, marginBottom: 6 },
  subtitle: { fontSize: 14, color: C.muted, marginBottom: 28 },
  label: { fontSize: 12, fontWeight: "700", color: C.muted, marginBottom: 6, marginTop: 16 },
  labelRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 16, marginBottom: 6 },
  forgotLink: { fontSize: 11, color: C.brand },
  input: {
    backgroundColor: "rgba(255,255,255,0.045)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: C.ink,
    fontSize: 14,
    marginBottom: 0,
  },
  inputRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  showBtn: { paddingHorizontal: 8 },
  showBtnText: { fontSize: 11, color: C.dim, fontWeight: "500" },
  errorBox: {
    backgroundColor: "rgba(251,91,107,0.10)",
    borderRadius: 16,
    padding: 12,
    marginTop: 12,
  },
  errorText: { color: C.danger, fontSize: 12, fontWeight: "500" },
  submitBtn: { borderRadius: 16, paddingVertical: 16, alignItems: "center" },
  submitBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  dividerRow: { flexDirection: "row", alignItems: "center", gap: 12, marginVertical: 24 },
  dividerLine: { flex: 1, height: 1, backgroundColor: C.line },
  dividerText: { fontSize: 12, color: C.dim },
  googleBtn: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    backgroundColor: "rgba(255,255,255,0.06)",
    paddingVertical: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  googleIcon: {
    fontSize: 16,
    fontWeight: "900",
    color: "#EA4335",
  },
  googleBtnText: { color: C.ink, fontWeight: "700", fontSize: 15 },
  registerBtn: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.line,
    paddingVertical: 16,
    alignItems: "center",
  },
  registerBtnText: { color: C.ink, fontWeight: "700", fontSize: 15 },
  footer: { marginTop: 32, textAlign: "center", color: C.dim, fontSize: 11, lineHeight: 18 },
});
