import React, { useEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, Alert, Modal, Image } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { C, IconChevron } from "@/components/ui";
import { apiFetch } from "@/lib/auth-client";

type PixData = {
  payment_id: number;
  qr_code: string;
  qr_code_base64: string;
  planId: string;
};

const BOOST_PACKS = [
  { id: "b1", label: "1 Boost", price: "R$ 19" },
  { id: "b5", label: "5 Boosts", price: "R$ 69" },
  { id: "b10", label: "10 Boosts", price: "R$ 119" },
];

const PLANS = [
  { id: "starter", name: "Starter", price: "Grátis", features: ["5 matches/mês", "Chat básico", "1 projeto ativo"] },
  {
    id: "pro", name: "Pro", price: "R$ 49/mês",
    features: [
      "Matches ilimitados",
      "Ver quem demonstrou interesse",
      "Chat ilimitado",
      "2 Boosts por mês",
      "Calculadora de ganhos",
      "Acesso completo às oportunidades",
    ],
    highlight: true,
  },
  {
    id: "elite", name: "Elite", price: "R$ 129/mês",
    features: [
      "Tudo do Plano Pro",
      "5 Boosts por mês",
      "Destaque nacional",
      "✨ Primeira Impressão",
      "Perfil verificado",
      "Ranking Premium",
      "Relatórios completos",
      "Prioridade nas recomendações",
    ],
  },
];

export default function CarteiraScreen() {
  const [currentPlan, setCurrentPlan] = useState<string>("free");
  const [loadingPlan, setLoadingPlan] = useState(true);
  const [subscribing, setSubscribing] = useState<string | null>(null);
  const [pix, setPix] = useState<PixData | null>(null);
  const [pixConfirming, setPixConfirming] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [boostAtivo, setBoostAtivo] = useState<{ expiresAt: string } | null>(null);
  const [ativandoBoost, setAtivandoBoost] = useState(false);

  useEffect(() => {
    apiFetch("/api/monetizacao/boost")
      .then(r => r.ok ? r.json() : null)
      .then(d => d?.boostAtivo && setBoostAtivo(d.boostAtivo))
      .catch(() => {});
  }, []);

  async function ativarBoost() {
    setAtivandoBoost(true);
    try {
      const res = await apiFetch("/api/monetizacao/boost", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setBoostAtivo({ expiresAt: data.expiresAt });
        Alert.alert("🚀 Boost ativado!", "Seu perfil estará em destaque por 24 horas.");
      } else {
        Alert.alert("Erro", data.error ?? "Erro ao ativar boost.");
      }
    } catch {
      Alert.alert("Erro", "Sem conexão. Tente novamente.");
    } finally {
      setAtivandoBoost(false);
    }
  }

  const boostExpiraEm = boostAtivo?.expiresAt
    ? new Date(boostAtivo.expiresAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
    : null;

  function refreshPlan() {
    return apiFetch("/api/perfil/plano")
      .then(r => r.json())
      .then(d => setCurrentPlan(d.plano ?? "free"))
      .catch(() => {});
  }

  useEffect(() => {
    refreshPlan().finally(() => setLoadingPlan(false));
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, []);

  function startPolling(planId: string) {
    let attempts = 0;
    setPixConfirming(true);
    pollRef.current = setInterval(async () => {
      attempts += 1;
      const res = await apiFetch("/api/perfil/plano");
      const d = await res.json().catch(() => ({}));
      if (d.plano === planId) {
        if (pollRef.current) clearInterval(pollRef.current);
        setPixConfirming(false);
        setCurrentPlan(d.plano);
        setPix(null);
        Alert.alert("Pagamento confirmado!", "Seu plano foi atualizado.");
      } else if (attempts >= 40) {
        if (pollRef.current) clearInterval(pollRef.current);
        setPixConfirming(false);
      }
    }, 5000);
  }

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

  async function handlePix(planId: string) {
    setSubscribing(planId);
    try {
      const res = await apiFetch("/api/mercadopago/pix", {
        method: "POST",
        body: JSON.stringify({ plan_id: planId }),
      });
      const data = await res.json();
      if (!res.ok || !data.qr_code_base64) {
        Alert.alert("Erro", data.error ?? "Não foi possível gerar o Pix. Tente novamente.");
        return;
      }
      setPix({ payment_id: data.payment_id, qr_code: data.qr_code, qr_code_base64: data.qr_code_base64, planId });
      startPolling(planId);
    } catch {
      Alert.alert("Erro", "Erro de conexão. Tente novamente.");
    } finally {
      setSubscribing(null);
    }
  }

  function closePix() {
    if (pollRef.current) clearInterval(pollRef.current);
    setPixConfirming(false);
    setPix(null);
  }

  const planLabel = currentPlan === "pro" ? "Pro" : currentPlan === "elite" ? "Elite" : "Starter";
  const isPaid = currentPlan === "pro" || currentPlan === "elite";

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

        {/* Boost Profissional */}
        <View style={styles.boostCard}>
          <View style={styles.boostHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.boostTitle}>🚀 Boost Profissional</Text>
              <Text style={styles.boostSubtitle}>Destaque seu perfil por 24 horas</Text>
            </View>
            {isPaid && !boostAtivo && (
              <Text style={styles.boostQuota}>{currentPlan === "elite" ? "5/mês" : "2/mês"}</Text>
            )}
            {boostAtivo && (
              <View style={styles.boostActiveBadge}>
                <Text style={styles.boostActiveText}>Ativo até {boostExpiraEm}</Text>
              </View>
            )}
          </View>

          {isPaid ? (
            boostAtivo ? (
              <View style={styles.boostActiveBox}>
                <Text style={styles.boostActiveBoxText}>Seu perfil está em destaque nas buscas até às {boostExpiraEm}</Text>
              </View>
            ) : (
              <TouchableOpacity onPress={ativarBoost} disabled={ativandoBoost} activeOpacity={0.85}>
                <LinearGradient colors={["#fb923c", "#ea580c"]} style={[styles.boostBtn, ativandoBoost && { opacity: 0.6 }]}>
                  {ativandoBoost ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.boostBtnText}>🚀 Ativar Boost agora</Text>}
                </LinearGradient>
              </TouchableOpacity>
            )
          ) : (
            <>
              <Text style={styles.boostDesc}>
                Perfis impulsionados recebem até 5× mais visualizações e solicitações de conexão.
              </Text>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {BOOST_PACKS.map(pack => (
                  <View key={pack.id} style={styles.boostPack}>
                    <Text style={styles.boostPackLabel}>{pack.label}</Text>
                    <Text style={styles.boostPackPrice}>{pack.price}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.boostFooterNote}>Ou incluso nos planos Pro e Elite</Text>
            </>
          )}
        </View>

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
              {plan.id !== "starter" && !isCurrentPlan && (
                <TouchableOpacity
                  activeOpacity={0.75}
                  style={{ marginTop: 10 }}
                  disabled={isLoading}
                  onPress={() => handlePix(plan.id)}
                >
                  <Text style={styles.pixLink}>
                    {isLoading ? "Gerando Pix..." : "Pagar com Pix"}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}

        <Text style={styles.mpNote}>
          Pagamentos processados com segurança pelo Mercado Pago · LGPD
        </Text>
      </ScrollView>

      <Modal visible={!!pix} animationType="slide" transparent onRequestClose={closePix}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Pague com Pix</Text>
            {pix && (
              <>
                <Image
                  source={{ uri: `data:image/png;base64,${pix.qr_code_base64}` }}
                  style={styles.qrImage}
                  resizeMode="contain"
                />
                <Text style={styles.modalLabel}>Código copia e cola</Text>
                <Text style={styles.pixCode} selectable numberOfLines={3}>
                  {pix.qr_code}
                </Text>
                <View style={styles.modalStatusRow}>
                  {pixConfirming && <ActivityIndicator color={C.brand} size="small" />}
                  <Text style={styles.modalStatusText}>
                    {pixConfirming ? "Aguardando confirmação do pagamento..." : "Pagamento pendente"}
                  </Text>
                </View>
              </>
            )}
            <TouchableOpacity onPress={closePix} style={{ marginTop: 20 }} activeOpacity={0.85}>
              <View style={styles.modalCloseBtn}>
                <Text style={styles.modalCloseBtnText}>Fechar</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  boostCard: { backgroundColor: "rgba(255,255,255,0.065)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", borderRadius: 22, padding: 16 },
  boostHeader: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 10, gap: 8 },
  boostTitle: { fontSize: 14, fontWeight: "700", color: C.ink },
  boostSubtitle: { fontSize: 12, color: C.muted, marginTop: 2 },
  boostQuota: { fontSize: 12, color: C.muted },
  boostActiveBadge: { backgroundColor: "rgba(45,212,127,0.15)", borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  boostActiveText: { fontSize: 11, fontWeight: "700", color: C.success },
  boostBtn: { borderRadius: 16, paddingVertical: 13, alignItems: "center" },
  boostBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  boostActiveBox: { backgroundColor: "rgba(45,212,127,0.08)", borderWidth: 1, borderColor: "rgba(45,212,127,0.2)", borderRadius: 16, paddingVertical: 10, paddingHorizontal: 12, alignItems: "center" },
  boostActiveBoxText: { fontSize: 12, color: C.success, fontWeight: "500", textAlign: "center" },
  boostDesc: { fontSize: 12, color: C.muted, marginBottom: 12, lineHeight: 18 },
  boostPack: { flex: 1, backgroundColor: "rgba(255,255,255,0.045)", borderWidth: 1, borderColor: C.line, borderRadius: 16, paddingVertical: 10, alignItems: "center" },
  boostPackLabel: { fontSize: 12, fontWeight: "700", color: C.ink },
  boostPackPrice: { fontSize: 11, fontWeight: "600", color: C.brand, marginTop: 2 },
  boostFooterNote: { textAlign: "center", fontSize: 11, color: C.dim, marginTop: 8 },
  pixLink: { textAlign: "center", color: C.brand, fontSize: 13, fontWeight: "600" },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" },
  modalCard: {
    backgroundColor: C.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: C.line,
    padding: 24,
    alignItems: "center",
  },
  modalTitle: { fontSize: 18, fontWeight: "700", color: C.ink, marginBottom: 16 },
  qrImage: { width: 220, height: 220, backgroundColor: "#fff", borderRadius: 12 },
  modalLabel: { fontSize: 12, fontWeight: "700", color: C.muted, marginTop: 20, marginBottom: 6, alignSelf: "flex-start" },
  pixCode: {
    color: C.ink, fontSize: 12, backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 12, padding: 12, width: "100%",
  },
  modalStatusRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 20 },
  modalStatusText: { color: C.muted, fontSize: 12 },
  modalCloseBtn: { borderRadius: 14, borderWidth: 1, borderColor: C.line, paddingVertical: 13, paddingHorizontal: 40 },
  modalCloseBtnText: { color: C.ink, fontWeight: "700", fontSize: 14 },
});
