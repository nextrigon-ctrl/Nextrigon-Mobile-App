import React from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, Image,
} from "react-native";
import { router } from "expo-router";
import { useSession, signOut } from "@/lib/auth-client";
import { C, Avatar, IconChevron } from "@/components/ui";

function initials(name: string) {
  return name.split(" ").slice(0, 2).map(n => n[0]).join("").toUpperCase();
}

export default function PerfilScreen() {
  const { data: session } = useSession();
  const user = session?.user;

  const name = user?.name || "Usuário";
  const inits = initials(name);

  const MENU = [
    { label: "Editar perfil", href: "/(app)/perfil/editar" as const },
    { label: "Verificação OAB", href: "/(app)/verificacao" as const },
    { label: "Carteira e créditos", href: "/(app)/perfil/carteira" as const },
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
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        {[
          { label: "Nota geral", value: "—" },
          { label: "Projetos", value: "0" },
          { label: "Resposta", value: "—" },
        ].map(s => (
          <View key={s.label} style={styles.statCard}>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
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
