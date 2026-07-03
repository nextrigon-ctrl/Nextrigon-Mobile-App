import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { apiFetch } from "@/lib/auth-client";
import { C, Avatar, IconChevron } from "@/components/ui";

const RANKING_SEMANAL = [
  { pos: 1, name: "Dr. Bruno Tavares", area: "Direito Empresarial", city: "SP", initials: "BT", grad: ["#c084fc", "#7c3aed"] as [string, string], score: 98 },
  { pos: 2, name: "Dra. Marina Alves", area: "Direito Penal", city: "SP", initials: "MA", grad: ["#fb923c", "#ea580c"] as [string, string], score: 95 },
  { pos: 3, name: "Dr. Rafael Costa", area: "Direito Tributário", city: "Campinas", initials: "RC", grad: ["#60a5fa", "#2563eb"] as [string, string], score: 91 },
  { pos: 4, name: "Dra. Helena Dias", area: "Trabalhista", city: "Guarulhos", initials: "HD", grad: ["#34d399", "#059669"] as [string, string], score: 87 },
  { pos: 5, name: "Dra. Lúcia Pereira", area: "Família e Sucessões", city: "Santo André", initials: "LP", grad: ["#f472b6", "#db2777"] as [string, string], score: 82 },
];

const MEDALHAS = [
  { emoji: "🏆", label: "Top 10 da semana", desc: "Entre os 10 mais buscados", cor: "#f59e0b" },
  { emoji: "🔥", label: "Perfil em alta", desc: "+200% de visualizações", cor: "#ef4444" },
  { emoji: "⭐", label: "Altamente avaliado", desc: "Média acima de 4.8", cor: "#a855f7" },
  { emoji: "💬", label: "Resposta rápida", desc: "Taxa de resposta acima de 90%", cor: "#3b82f6" },
  { emoji: "🤝", label: "Conector nato", desc: "Mais de 20 matches ativos", cor: "#10b981" },
  { emoji: "✅", label: "OAB verificado", desc: "Identidade confirmada", cor: "#6366f1" },
];

const POSICAO_COR: Record<number, string> = { 1: "#f59e0b", 2: "#9ca3af", 3: "#d97706" };

function MedalhaCard({ emoji, label, desc, cor, desbloqueado }: { emoji: string; label: string; desc: string; cor: string; desbloqueado: boolean }) {
  return (
    <View style={[styles.medalCard, !desbloqueado && { opacity: 0.4 }]}>
      <View style={[styles.medalIcon, { backgroundColor: `${cor}30` }]}>
        <Text style={{ fontSize: 20 }}>{desbloqueado ? emoji : "🔒"}</Text>
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.medalLabel} numberOfLines={1}>{label}</Text>
        <Text style={styles.medalDesc} numberOfLines={1}>{desc}</Text>
      </View>
      {desbloqueado && <View style={styles.medalDot} />}
    </View>
  );
}

export default function RankingScreen() {
  const [plano, setPlano] = useState("free");
  const [tab, setTab] = useState<"ranking" | "conquistas">("ranking");

  useEffect(() => {
    apiFetch("/api/perfil/plano").then(r => r.ok ? r.json() : null).then(d => setPlano(d?.plano ?? "free")).catch(() => {});
  }, []);

  const isPaid = plano === "pro" || plano === "elite";
  const [p1, p2, p3, ...rest] = RANKING_SEMANAL;

  return (
    <View style={styles.root}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <IconChevron size={20} color={C.muted} />
        </TouchableOpacity>
        <View>
          <Text style={styles.topBarTitle}>Ranking e Conquistas</Text>
          <Text style={styles.topBarSubtitle}>Destaque-se na plataforma</Text>
        </View>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Tabs */}
        <View style={styles.tabsRow}>
          <TouchableOpacity onPress={() => setTab("ranking")} activeOpacity={0.85} style={{ flex: 1 }}>
            {tab === "ranking" ? (
              <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.tabBtn}>
                <Text style={styles.tabTextActive}>🏆 Ranking</Text>
              </LinearGradient>
            ) : (
              <View style={styles.tabBtnInactive}><Text style={styles.tabText}>🏆 Ranking</Text></View>
            )}
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setTab("conquistas")} activeOpacity={0.85} style={{ flex: 1 }}>
            {tab === "conquistas" ? (
              <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.tabBtn}>
                <Text style={styles.tabTextActive}>⭐ Conquistas</Text>
              </LinearGradient>
            ) : (
              <View style={styles.tabBtnInactive}><Text style={styles.tabText}>⭐ Conquistas</Text></View>
            )}
          </TouchableOpacity>
        </View>

        {tab === "ranking" ? (
          <>
            <View style={styles.periodRow}>
              <Text style={styles.periodLabel}>ESTA SEMANA</Text>
              <View style={styles.periodBadge}><Text style={styles.periodBadgeText}>Sua área · SP</Text></View>
            </View>

            {/* Pódio */}
            <View style={styles.podiumCard}>
              <View style={styles.podiumRow}>
                <View style={styles.podiumItem}>
                  <Text style={styles.podiumPos}>2º</Text>
                  <Avatar initials={p2.initials} grad={p2.grad} size={52} />
                  <Text style={styles.podiumName} numberOfLines={1}>{p2.name.split(" ")[0]}</Text>
                  <Text style={{ fontSize: 18 }}>🥈</Text>
                </View>
                <View style={[styles.podiumItem, { marginTop: -12 }]}>
                  <Text style={styles.podiumPos}>1º</Text>
                  <Avatar initials={p1.initials} grad={p1.grad} size={64} />
                  <Text style={styles.podiumNameBig} numberOfLines={1}>{p1.name.split(" ").slice(0, 2).join(" ")}</Text>
                  <Text style={{ fontSize: 20 }}>🥇</Text>
                </View>
                <View style={styles.podiumItem}>
                  <Text style={styles.podiumPos}>3º</Text>
                  <Avatar initials={p3.initials} grad={p3.grad} size={52} />
                  <Text style={styles.podiumName} numberOfLines={1}>{p3.name.split(" ")[0]}</Text>
                  <Text style={{ fontSize: 18 }}>🥉</Text>
                </View>
              </View>
            </View>

            {/* Lista completa */}
            <View style={{ gap: 8, marginBottom: 16 }}>
              {RANKING_SEMANAL.map(p => (
                <View key={p.pos} style={styles.rankRow}>
                  <Text style={styles.rankPos}>#{p.pos}</Text>
                  <Avatar initials={p.initials} grad={p.grad} size={40} />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.rankName} numberOfLines={1}>{p.name}</Text>
                    <Text style={styles.rankMeta} numberOfLines={1}>{p.area} · {p.city}</Text>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <Text style={[styles.rankScore, { color: POSICAO_COR[p.pos] ?? C.ink }]}>{p.score}</Text>
                    <Text style={styles.rankPts}>pts</Text>
                  </View>
                </View>
              ))}
            </View>

            {!isPaid ? (
              <View style={styles.ctaCard}>
                <Text style={styles.ctaTitle}>🚀 Entre no ranking Premium</Text>
                <Text style={styles.ctaDesc}>
                  Assinantes Pro e Elite têm destaque prioritário e aparecem com maior frequência para outros profissionais.
                </Text>
                <TouchableOpacity onPress={() => router.push("/(app)/perfil/carteira")} activeOpacity={0.85}>
                  <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.ctaBtn}>
                    <Text style={styles.ctaBtnText}>Assinar Plano Pro</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.ctaCard}>
                <Text style={styles.ctaTitle}>📈 Sua posição atual</Text>
                <Text style={styles.ctaBigNumber}>#47</Text>
                <Text style={styles.ctaDesc}>Continue engajando para subir no ranking</Text>
              </View>
            )}
          </>
        ) : (
          <>
            <Text style={styles.conquistasHint}>Desbloqueie selos completando ações na plataforma</Text>
            <View style={{ gap: 8 }}>
              {MEDALHAS.map((m, idx) => (
                <MedalhaCard key={m.label} {...m} desbloqueado={isPaid ? idx < 3 : idx < 1} />
              ))}
            </View>
            {!isPaid && (
              <View style={[styles.ctaCard, { marginTop: 16 }]}>
                <Text style={styles.ctaTitle}>👑 Desbloqueie mais conquistas</Text>
                <Text style={styles.ctaDesc}>
                  Selos de autoridade aumentam sua visibilidade e geram mais confiança nos parceiros.
                </Text>
                <TouchableOpacity onPress={() => router.push("/(app)/perfil/carteira")} activeOpacity={0.85}>
                  <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.ctaBtn}>
                    <Text style={styles.ctaBtnText}>Assinar Plano Pro</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12, borderBottomWidth: 1, borderColor: C.line },
  backBtn: { padding: 4 },
  topBarTitle: { fontSize: 16, fontWeight: "700", color: C.ink, textAlign: "center" },
  topBarSubtitle: { fontSize: 10, color: C.muted, textAlign: "center", marginTop: 2 },
  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40 },
  tabsRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  tabBtn: { borderRadius: 16, paddingVertical: 11, alignItems: "center" },
  tabBtnInactive: { borderRadius: 16, paddingVertical: 11, alignItems: "center", backgroundColor: "rgba(255,255,255,0.045)", borderWidth: 1, borderColor: "rgba(255,255,255,0.07)" },
  tabTextActive: { color: "#fff", fontWeight: "700", fontSize: 13 },
  tabText: { color: C.muted, fontWeight: "700", fontSize: 13 },
  periodRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  periodLabel: { fontSize: 11, fontWeight: "700", color: C.muted, letterSpacing: 0.5 },
  periodBadge: { backgroundColor: "rgba(234,88,12,0.15)", borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  periodBadgeText: { fontSize: 11, fontWeight: "600", color: C.brand },
  podiumCard: { backgroundColor: "rgba(255,255,255,0.065)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", borderRadius: 24, padding: 16, marginBottom: 12 },
  podiumRow: { flexDirection: "row", alignItems: "flex-end", justifyContent: "center", gap: 12 },
  podiumItem: { alignItems: "center", gap: 5 },
  podiumPos: { fontSize: 10, color: C.muted },
  podiumName: { fontSize: 11, fontWeight: "600", color: C.ink, maxWidth: 64, textAlign: "center" },
  podiumNameBig: { fontSize: 12, fontWeight: "700", color: C.ink, maxWidth: 72, textAlign: "center" },
  rankRow: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "rgba(255,255,255,0.065)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", borderRadius: 18, paddingHorizontal: 16, paddingVertical: 12 },
  rankPos: { width: 24, textAlign: "center", fontSize: 13, fontWeight: "900", color: C.dim },
  rankName: { fontSize: 14, fontWeight: "600", color: C.ink },
  rankMeta: { fontSize: 12, color: C.muted, marginTop: 1 },
  rankScore: { fontSize: 14, fontWeight: "900" },
  rankPts: { fontSize: 10, color: C.dim },
  ctaCard: { backgroundColor: "rgba(255,255,255,0.065)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", borderRadius: 24, padding: 16, alignItems: "center" },
  ctaTitle: { fontSize: 14, fontWeight: "700", color: C.ink, marginBottom: 4 },
  ctaDesc: { fontSize: 12, color: C.muted, textAlign: "center", marginBottom: 12 },
  ctaBigNumber: { fontSize: 30, fontWeight: "900", color: C.brand, marginBottom: 2 },
  ctaBtn: { borderRadius: 16, paddingVertical: 13, paddingHorizontal: 40, alignItems: "center" },
  ctaBtnText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  conquistasHint: { fontSize: 12, color: C.muted, marginBottom: 12 },
  medalCard: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "rgba(255,255,255,0.065)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", borderRadius: 18, padding: 12 },
  medalIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  medalLabel: { fontSize: 13, fontWeight: "600", color: C.ink },
  medalDesc: { fontSize: 11, color: C.muted, marginTop: 1 },
  medalDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.success },
});
