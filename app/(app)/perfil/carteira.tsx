import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, Alert } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { C, IconChevron } from "@/components/ui";
import { apiFetch } from "@/lib/auth-client";

const PLANS = [
  { id: "starter", name: "Starter", price: "Grátis", features: ["5 matches/mês", "Chat básico", "1 projeto ativo"] },
  { id: "pro", name: "Pro", price: "R$ 49/mês", features: ["Matches ilimitados", "Chat avançado", "Projetos ilimitados", "Verificação OAB prioritária"], highlight: true },
  { id: "escritorio", name: "Escritório", price: "R$ 129/mês", features: ["Tudo do Pro", "Múltiplos usuários", "Relatórios avançados", "Suporte prioritário"] },
];

export default function CarteiraScreen() {
  const [currentPlan, setCurrentPlan] = useState<string>("free");
  const [loadingPlan, setLoadingPlan] = useState(true);
  const [subscribing, setSubscribing] = useState<string | null>(null);

  useEffect(() => {
    apiFetch("/api/perfil/plano")
      .then(r => r.json())
      .then(d => setCurrentPlan(d.plano ?? "free"))
      .catch(() => {})
      .finally(() => setLoadingPlan(false));
  }, []);

  async function handleSubscribe(planId: string) {
    setSubscribing(planId);
    try {
      const res = await apiFetch("/api/mercadopago/assinatura", {
        method: "POST",
        body: JSON.stringify({ plan_id: planId }),
      });
      const data = await res.json();
      if (!res.ok || !data.init_point) {
        Alert.alert("Erro", data.error ?? "Não foi possível iniciar o pagamento. Tente novamente.");
        return;
      }
      const result = await WebBrowser.openBrowserAsync(data.init_point);
      if (result.type === "cancel" || result.type === "dismiss") {
        // user closed browser, refresh plan status
        apiFetch("/api/perfil/plano")
          .then(r => r.json())
          .then(d => setCurrentPlan(d.plano ?? "free"))
          .catch(() => {});
      }
    } catch {
      Alert.alert("Erro", "Erro de conexão. Tente novamente.");
    } finally {
      setSubscribing(null);
    }
  }

  const planLabel = currentPlan === "pro" ? "Pro" : currentPlan === "escritorio" ? "Escritório" : "Starter";

  return (
    <View style={styles.root}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <IconChevron size={20} color={C.muted} />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Carteira e créditos</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Saldo */}
        <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Plano atual</Text>
          {loadingPlan ? (
            <ActivityIndicator color="#fff" style={{ marginTop: 8 }} />
          ) : (
            <>
              <Text style={styles.balanceValue}>{planLabel}</Text>
              <Text style={styles.balanceNote}>{currentPlan === "free" ? "Gratuito" : "Ativo"}</Text>
            </>
          )}
        </LinearGradient>

        <Text style={styles.sectionTitle}>Upgrade de plano</Text>

        {PLANS.map(plan => {
          const isCurrentPlan = plan.id === currentPlan || (plan.id === "starter" && currentPlan === "free");
          const isLoading = subscribing === plan.id;

          return (
            <View
              key={plan.id}
              style={[styles.planCard, plan.highlight && styles.planCardHighlight]}
            >
              {plan.highlight && (
                <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.planBadge}>
                  <Text style={styles.planBadgeText}>Mais popular</Text>
                </LinearGradient>
              )}
              <View style={styles.planHeader}>
                <Text style={styles.planName}>{plan.name}</Text>
                <Text style={[styles.planPrice, plan.highlight && { color: C.brand }]}>{plan.price}</Text>
              </View>
              <View style={{ gap: 6, marginTop: 12 }}>
                {plan.features.map(f => (
                  <Text key={f} style={styles.planFeature}>✓ {f}</Text>
                ))}
              </View>
              {plan.id !== "starter" && (
                <TouchableOpacity
                  activeOpacity={0.85}
                  style={{ marginTop: 16 }}
                  disabled={isCurrentPlan || isLoading}
                  onPress={() => handleSubscribe(plan.id)}
                >
                  {plan.highlight ? (
                    <LinearGradient
                      colors={["#fb923c", "#ea580c"]}
                      style={[styles.planBtn, (isCurrentPlan || isLoading) && { opacity: 0.5 }]}
                    >
                      {isLoading ? (
                        <ActivityIndicator color="#fff" size="small" />
                      ) : (
                        <Text style={styles.planBtnTextActive}>
                          {isCurrentPlan ? "Plano atual" : "Assinar agora"}
                        </Text>
                      )}
                    </LinearGradient>
                  ) : (
                    <View style={[styles.planBtnOutline, (isCurrentPlan || isLoading) && { opacity: 0.5 }]}>
                      {isLoading ? (
                        <ActivityIndicator color={C.muted} size="small" />
                      ) : (
                        <Text style={styles.planBtnText}>
                          {isCurrentPlan ? "Plano atual" : "Assinar"}
                        </Text>
                      )}
                    </View>
                  )}
                </TouchableOpacity>
              )}
            </View>
          );
        })}

        <Text style={styles.mpNote}>
          Pagamentos processados com segurança pelo Mercado Pago · LGPD
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12, borderBottomWidth: 1, borderColor: C.line },
  backBtn: { padding: 4 },
  topBarTitle: { fontSize: 16, fontWeight: "700", color: C.ink },
  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40, gap: 16 },
  balanceCard: { borderRadius: 22, padding: 24, marginBottom: 4 },
  balanceLabel: { color: "rgba(255,255,255,0.8)", fontSize: 12, fontWeight: "600" },
  balanceValue: { color: "#fff", fontSize: 32, fontWeight: "900", marginTop: 4 },
  balanceNote: { color: "rgba(255,255,255,0.7)", fontSize: 13, marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: C.ink, marginBottom: -4 },
  planCard: {
    backgroundColor: "rgba(255,255,255,0.065)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    borderRadius: 20,
    padding: 20,
    position: "relative",
    overflow: "hidden",
  },
  planCardHighlight: { borderColor: "rgba(234,88,12,0.4)" },
  planBadge: { position: "absolute", top: 16, right: 16, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  planBadgeText: { color: "#fff", fontSize: 10, fontWeight: "700" },
  planHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  planName: { fontSize: 18, fontWeight: "700", color: C.ink },
  planPrice: { fontSize: 16, fontWeight: "700", color: C.muted },
  planFeature: { color: C.muted, fontSize: 13 },
  planBtn: { borderRadius: 14, paddingVertical: 13, alignItems: "center" },
  planBtnOutline: { borderRadius: 14, borderWidth: 1, borderColor: C.line, paddingVertical: 13, alignItems: "center" },
  planBtnTextActive: { color: "#fff", fontWeight: "700", fontSize: 14 },
  planBtnText: { color: C.muted, fontWeight: "600", fontSize: 14 },
  mpNote: { textAlign: "center", color: C.dim, fontSize: 11, marginTop: 4 },
});
