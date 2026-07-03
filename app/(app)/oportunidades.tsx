import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { router } from "expo-router";
import { apiFetch } from "@/lib/auth-client";
import { C, Avatar, IconChevron } from "@/components/ui";

type Stats = { likesRecebidos: number; likesSemana: number; matchesAtivos: number; plano: string };

const PERFIS_MOCK = [
  { id: "1", area: "Direito Tributário", city: "São Paulo", uf: "SP", initials: "AT", grad: ["#60a5fa", "#2563eb"] as [string, string], horasAtras: 2 },
  { id: "2", area: "Perícia Contábil", city: "Campinas", uf: "SP", initials: "PC", grad: ["#34d399", "#059669"] as [string, string], horasAtras: 5 },
  { id: "3", area: "LGPD e Privacidade", city: "Rio de Janeiro", uf: "RJ", initials: "LG", grad: ["#c084fc", "#7c3aed"] as [string, string], horasAtras: 18 },
  { id: "4", area: "Recuperação Judicial", city: "Belo Horizonte", uf: "MG", initials: "RJ", grad: ["#fb923c", "#ea580c"] as [string, string], horasAtras: 32 },
  { id: "5", area: "Direito Trabalhista", city: "Porto Alegre", uf: "RS", initials: "DT", grad: ["#f472b6", "#db2777"] as [string, string], horasAtras: 47 },
];

function tempoAtras(horas: number) {
  return horas < 24 ? `${horas}h atrás` : `${Math.floor(horas / 24)}d atrás`;
}

export default function OportunidadesScreen() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    apiFetch("/api/monetizacao/stats").then(r => r.ok ? r.json() : null).then(setStats).catch(() => {});
  }, []);

  const plano = stats?.plano ?? "free";
  const isPaid = plano === "pro" || plano === "elite";
  const total = stats?.likesRecebidos ?? PERFIS_MOCK.length;
  const likesSemana = stats?.likesSemana ?? 0;

  return (
    <View style={styles.root}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <IconChevron size={20} color={C.muted} />
        </TouchableOpacity>
        <View>
          <Text style={styles.topBarTitle}>Oportunidades</Text>
          <Text style={styles.topBarSubtitle}>Profissionais que querem trabalhar com você</Text>
        </View>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Stats banner */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{total}</Text>
            <Text style={styles.statLabel}>Este mês</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{likesSemana}</Text>
            <Text style={styles.statLabel}>Esta semana</Text>
          </View>
        </View>

        {/* FOMO lock para free */}
        {!isPaid && (
          <View style={styles.fomoBox}>
            <Text style={styles.fomoTitle}>
              🔒 {total} profissiona{total === 1 ? "l quer" : "is querem"} trabalhar com você
            </Text>
            <Text style={styles.fomoDesc}>
              Assine o Plano Pro para ver os nomes, perfis completos e iniciar conversa.
            </Text>
            <TouchableOpacity onPress={() => router.push("/(app)/perfil/carteira")} activeOpacity={0.85}>
              <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.fomoBtn}>
                <Text style={styles.fomoBtnText}>Desbloquear oportunidades · R$ 49/mês</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {/* Lista de perfis */}
        <View style={{ gap: 8 }}>
          {PERFIS_MOCK.map(p => (
            <View key={p.id} style={styles.card}>
              <View style={styles.avatarWrap}>
                <Avatar initials={p.initials} grad={p.grad} size={48} />
                {!isPaid && (
                  <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill}>
                    <View style={styles.lockOverlay}><Text style={{ fontSize: 16 }}>🔒</Text></View>
                  </BlurView>
                )}
              </View>

              <View style={{ flex: 1, minWidth: 0 }}>
                {isPaid ? (
                  <>
                    <Text style={styles.cardName} numberOfLines={1}>{p.area}</Text>
                    <Text style={styles.cardMeta}>{p.city} · {p.uf}</Text>
                  </>
                ) : (
                  <>
                    <Text style={styles.cardNameBlur} numberOfLines={1}>Especialista Anônimo</Text>
                    <Text style={styles.cardMeta}>{p.city} · {p.uf}</Text>
                  </>
                )}
              </View>

              <View style={{ alignItems: "flex-end", gap: 4 }}>
                <Text style={styles.cardTime}>{tempoAtras(p.horasAtras)}</Text>
                {isPaid ? (
                  <TouchableOpacity onPress={() => router.push("/(app)/chat")} style={styles.cardBtn}>
                    <Text style={styles.cardBtnText}>Conversar</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity onPress={() => router.push("/(app)/perfil/carteira")} style={[styles.cardBtn, { backgroundColor: "rgba(234,88,12,0.08)" }]}>
                    <Text style={[styles.cardBtnText, { opacity: 0.7 }]}>Ver</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}
        </View>

        {/* FOMO adicional para free */}
        {!isPaid && (
          <View style={styles.fomoBox2}>
            <Text style={styles.fomoTitle2}>Você perdeu oportunidades esta semana</Text>
            <Text style={styles.fomoDesc}>
              {likesSemana} profissiona{likesSemana === 1 ? "l tentou" : "is tentaram"} falar com você. Sem o Plano Pro, elas expiram em 7 dias.
            </Text>
            <TouchableOpacity onPress={() => router.push("/(app)/perfil/carteira")} activeOpacity={0.85}>
              <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.fomoBtn}>
                <Text style={styles.fomoBtnText}>Assinar Plano Pro</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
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
  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40, gap: 16 },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: { flex: 1, backgroundColor: "rgba(255,255,255,0.065)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", borderRadius: 18, paddingVertical: 16, alignItems: "center" },
  statValue: { fontSize: 24, fontWeight: "900", color: C.brand },
  statLabel: { fontSize: 11, color: C.muted, marginTop: 2 },
  fomoBox: { borderWidth: 1, borderColor: "rgba(234,88,12,0.3)", backgroundColor: "rgba(234,88,12,0.08)", borderRadius: 18, padding: 16 },
  fomoBox2: { borderWidth: 1, borderColor: C.line, backgroundColor: "rgba(255,255,255,0.03)", borderRadius: 18, padding: 16, alignItems: "center" },
  fomoTitle: { fontSize: 14, fontWeight: "700", color: C.ink, marginBottom: 4 },
  fomoTitle2: { fontSize: 14, fontWeight: "700", color: C.ink, marginBottom: 4, textAlign: "center" },
  fomoDesc: { fontSize: 12, color: C.muted, marginBottom: 12, textAlign: "center" },
  fomoBtn: { borderRadius: 16, paddingVertical: 13, alignItems: "center" },
  fomoBtnText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  card: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "rgba(255,255,255,0.065)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", borderRadius: 18, paddingHorizontal: 14, paddingVertical: 12 },
  avatarWrap: { width: 48, height: 48, borderRadius: 16, overflow: "hidden" },
  lockOverlay: { flex: 1, alignItems: "center", justifyContent: "center" },
  cardName: { fontSize: 14, fontWeight: "700", color: C.ink },
  cardNameBlur: { fontSize: 14, fontWeight: "700", color: C.ink, opacity: 0.35 },
  cardMeta: { fontSize: 12, color: C.muted, marginTop: 2 },
  cardTime: { fontSize: 10, color: C.dim },
  cardBtn: { backgroundColor: "rgba(234,88,12,0.15)", borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5 },
  cardBtnText: { fontSize: 11, fontWeight: "700", color: C.brand },
});
