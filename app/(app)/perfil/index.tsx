import React, { useEffect, useState } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, Image,
} from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useSession, signOut, apiFetch } from "@/lib/auth-client";
import { C, Avatar, IconChevron } from "@/components/ui";

function initials(name: string) {
  return name.split(" ").slice(0, 2).map(n => n[0]).join("").toUpperCase();
}

const PLANO_LABEL: Record<string, string> = { free: "Gratuito", pro: "Pro", elite: "Elite" };
const PLANO_COR: Record<string, string> = { free: "#9ca3af", pro: "#fb923c", elite: "#a855f7" };
const PLANO_EMOJI: Record<string, string> = { free: "⚡", pro: "🚀", elite: "👑" };

const GANHOS_DEMO = { conexoes: 8, parcerias: 3, honorarios: 12500, oportunidades: 14, estimativa: 28000 };

type Stats = { likesRecebidos: number; likesSemana: number; matchesAtivos: number };

export default function PerfilScreen() {
  const { data: session } = useSession();
  const user = session?.user;
  const [stats, setStats] = useState<Stats | null>(null);
  const [plano, setPlano] = useState("free");

  useEffect(() => {
    apiFetch("/api/monetizacao/stats").then(r => r.ok ? r.json() : null).then(setStats).catch(() => {});
    apiFetch("/api/perfil/plano").then(r => r.ok ? r.json() : null).then(d => setPlano(d?.plano ?? "free")).catch(() => {});
  }, []);

  const isPaid = plano === "pro" || plano === "elite";

  const name = user?.name || "Usuário";
  const inits = initials(name);

  const MENU = [
    { label: "Editar perfil", href: "/(app)/perfil/editar" as const },
    { label: "Verificação OAB", href: "/(app)/verificacao" as const },
    { label: "Carteira e créditos", href: "/(app)/perfil/carteira" as const },
    { label: "Oportunidades recebidas", href: "/(app)/oportunidades" as const },
    { label: "Ranking e conquistas", href: "/(app)/ranking" as const },
    { label: "Privacidade e dados (LGPD)", href: "/(app)/perfil/privacidade" as const },
  ];

  async function handleLogout() {
    await signOut();
    router.replace("/(auth)/login");
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      {/* Avatar + nome */}
      <View style={styles.profileTop}>
        {user?.image ? (
          <Image source={{ uri: user.image }} style={styles.profileImg} />
        ) : (
          <Avatar initials={inits} grad={["#fb923c", "#ea580c"]} size={88} />
        )}
        <Text style={styles.profileName}>{name}</Text>
        <Text style={styles.profileEmail}>{user?.email}</Text>

        <TouchableOpacity
          onPress={() => router.push("/(app)/perfil/carteira")}
          activeOpacity={0.8}
          style={[styles.planBadge, { backgroundColor: `${PLANO_COR[plano]}25` }]}
        >
          <Text style={[styles.planBadgeText, { color: PLANO_COR[plano] }]}>
            {PLANO_EMOJI[plano]} Plano {PLANO_LABEL[plano]}{plano === "free" ? " · Fazer upgrade" : ""}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        {[
          { label: "Oportunidades", value: stats ? String(stats.likesRecebidos) : "—" },
          { label: "Matches ativos", value: stats ? String(stats.matchesAtivos) : "—" },
          { label: "Esta semana", value: stats ? String(stats.likesSemana) : "—" },
        ].map(s => (
          <View key={s.label} style={styles.statCard}>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Calculadora de Ganhos */}
      <View style={styles.ganhosCard}>
        <View style={styles.ganhosHeader}>
          <View>
            <Text style={styles.ganhosTitle}>CALCULADORA DE GANHOS</Text>
            <Text style={styles.ganhosSubtitle}>Resultados estimados este mês</Text>
          </View>
          <Text style={{ fontSize: 20 }}>💰</Text>
        </View>

        {isPaid ? (
          <View style={{ gap: 8 }}>
            <View style={styles.ganhosRow}>
              <Text style={styles.ganhosLabel}>Conexões feitas</Text>
              <Text style={styles.ganhosValue}>{GANHOS_DEMO.conexoes}</Text>
            </View>
            <View style={styles.ganhosRow}>
              <Text style={styles.ganhosLabel}>Parcerias fechadas</Text>
              <Text style={[styles.ganhosValue, { color: C.success }]}>{GANHOS_DEMO.parcerias}</Text>
            </View>
            <View style={styles.ganhosRow}>
              <Text style={styles.ganhosLabel}>Oportunidades recebidas</Text>
              <Text style={styles.ganhosValue}>{GANHOS_DEMO.oportunidades}</Text>
            </View>
            <View style={[styles.ganhosRow, styles.ganhosDivider]}>
              <Text style={styles.ganhosLabelBold}>Honorários gerados</Text>
              <Text style={styles.ganhosBig}>R$ {GANHOS_DEMO.honorarios.toLocaleString("pt-BR")}</Text>
            </View>
            <View style={styles.ganhosRow}>
              <Text style={styles.ganhosLabelBold}>Em negociação</Text>
              <Text style={[styles.ganhosValue, { color: C.brand }]}>R$ {GANHOS_DEMO.estimativa.toLocaleString("pt-BR")}</Text>
            </View>
          </View>
        ) : (
          <View style={{ alignItems: "center" }}>
            <Text style={styles.ganhosTeaser}>
              Acompanhe suas conexões, parcerias fechadas e honorários gerados pela plataforma.
            </Text>
            <TouchableOpacity onPress={() => router.push("/(app)/perfil/carteira")} activeOpacity={0.85} style={{ width: "100%", marginTop: 4 }}>
              <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.ganhosUnlockBtn}>
                <Text style={styles.ganhosUnlockText}>Desbloquear com Plano Pro</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Menu */}
      <View style={styles.menu}>
        {MENU.map(m => (
          <TouchableOpacity
            key={m.label}
            onPress={() => router.push(m.href as any)}
            style={styles.menuItem}
            activeOpacity={0.75}
          >
            <Text style={styles.menuLabel}>{m.label}</Text>
            <IconChevron size={16} color={C.dim} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Logout */}
      <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn} activeOpacity={0.75}>
        <Text style={styles.logoutText}>Sair da conta</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },
  profileTop: { alignItems: "center", paddingTop: 20, marginBottom: 24 },
  profileImg: { width: 88, height: 88, borderRadius: 22, borderWidth: 2, borderColor: "rgba(234,88,12,0.3)" },
  profileName: { fontSize: 22, fontWeight: "700", color: C.ink, marginTop: 12 },
  profileEmail: { fontSize: 13, color: C.muted, marginTop: 2 },
  statsRow: { flexDirection: "row", gap: 10, marginBottom: 24 },
  statCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.065)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: "center",
  },
  statValue: { fontSize: 18, fontWeight: "700", color: C.ink },
  statLabel: { fontSize: 10, color: C.muted, marginTop: 3 },
  planBadge: { marginTop: 10, borderRadius: 99, paddingHorizontal: 14, paddingVertical: 6 },
  planBadgeText: { fontSize: 12, fontWeight: "700" },
  ganhosCard: {
    backgroundColor: "rgba(255,255,255,0.065)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)",
    borderRadius: 20, padding: 16, marginBottom: 24,
  },
  ganhosHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  ganhosTitle: { fontSize: 11, fontWeight: "700", color: C.muted, letterSpacing: 0.5 },
  ganhosSubtitle: { fontSize: 11, color: C.dim, marginTop: 1 },
  ganhosRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  ganhosLabel: { fontSize: 12, color: C.muted },
  ganhosLabelBold: { fontSize: 12, color: C.muted, fontWeight: "700" },
  ganhosValue: { fontSize: 13, fontWeight: "700", color: C.ink },
  ganhosDivider: { paddingTop: 8, marginTop: 4, borderTopWidth: 1, borderTopColor: C.line },
  ganhosBig: { fontSize: 16, fontWeight: "900", color: C.success },
  ganhosTeaser: { fontSize: 12, color: C.muted, textAlign: "center", marginBottom: 8, lineHeight: 18 },
  ganhosUnlockBtn: { borderRadius: 16, paddingVertical: 12, alignItems: "center" },
  ganhosUnlockText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  menu: { gap: 6, marginBottom: 16 },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(255,255,255,0.045)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  menuLabel: { fontSize: 14, fontWeight: "500", color: C.ink },
  logoutBtn: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(251,91,107,0.3)",
    paddingVertical: 14,
    alignItems: "center",
  },
  logoutText: { color: C.danger, fontSize: 14, fontWeight: "600" },
});
