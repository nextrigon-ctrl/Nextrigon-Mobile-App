import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Switch, Alert, Share } from "react-native";
import { router } from "expo-router";
import { C, IconChevron } from "@/components/ui";
import { apiFetch, signOut } from "@/lib/auth-client";

export default function PrivacidadeScreen() {
  const [searchable, setSearchable] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [emailMarketing, setEmailMarketing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleExport() {
    setExporting(true);
    try {
      const res = await apiFetch("/api/perfil/exportar");
      if (!res.ok) throw new Error();
      const dados = await res.json();
      await Share.share({ message: JSON.stringify(dados, null, 2), title: "nextrigon-meus-dados.json" });
    } catch {
      Alert.alert("Erro", "Não foi possível exportar seus dados. Tente novamente.");
    } finally {
      setExporting(false);
    }
  }

  function handleDeleteAccount() {
    Alert.alert(
      "Excluir conta",
      "Esta ação é irreversível. Todos os seus dados pessoais serão removidos permanentemente.",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Excluir", style: "destructive", onPress: confirmDelete },
      ]
    );
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      const res = await apiFetch("/api/perfil/excluir", { method: "DELETE" });
      if (!res.ok) throw new Error();
      await signOut();
      router.replace("/(auth)/login");
    } catch {
      Alert.alert("Erro", "Não foi possível excluir a conta. Contato: privacidade@nextrigon.com.br");
    } finally {
      setDeleting(false);
    }
  }

  const items = [
    { label: "Aparecer nas buscas", desc: "Permite que outros advogados encontrem seu perfil.", value: searchable, onChange: setSearchable },
    { label: "Notificações push", desc: "Receber alertas de matches e mensagens.", value: notifications, onChange: setNotifications },
    { label: "E-mails de marketing", desc: "Novidades e dicas da plataforma.", value: emailMarketing, onChange: setEmailMarketing },
  ];

  return (
    <View style={styles.root}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <IconChevron size={20} color={C.muted} />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Privacidade e dados</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Preferências de privacidade</Text>

        {items.map(item => (
          <View key={item.label} style={styles.toggleCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.toggleLabel}>{item.label}</Text>
              <Text style={styles.toggleDesc}>{item.desc}</Text>
            </View>
            <Switch
              value={item.value}
              onValueChange={item.onChange}
              trackColor={{ false: C.line, true: C.brand }}
              thumbColor="#fff"
            />
          </View>
        ))}

        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Seus dados (LGPD)</Text>

        <View style={styles.infoCard}>
          <Text style={styles.infoText}>
            Seus dados são tratados em conformidade com a Lei Geral de Proteção de Dados (LGPD — Lei 13.709/2018).
            Você tem direito a solicitar acesso, correção ou exclusão dos seus dados a qualquer momento.
          </Text>
        </View>

        <TouchableOpacity onPress={handleExport} disabled={exporting} style={styles.actionItem} activeOpacity={0.75}>
          <Text style={styles.actionLabel}>{exporting ? "Exportando..." : "Exportar meus dados"}</Text>
          <IconChevron size={16} color={C.dim} />
        </TouchableOpacity>

        <TouchableOpacity onPress={handleDeleteAccount} disabled={deleting} style={styles.deleteBtn} activeOpacity={0.75}>
          <Text style={styles.deleteText}>{deleting ? "Excluindo..." : "Excluir minha conta"}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12, borderBottomWidth: 1, borderColor: C.line },
  backBtn: { padding: 4 },
  topBarTitle: { fontSize: 16, fontWeight: "700", color: C.ink },
  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40, gap: 10 },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: C.ink, marginBottom: 4 },
  toggleCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "rgba(255,255,255,0.045)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    borderRadius: 18,
    padding: 16,
  },
  toggleLabel: { fontSize: 14, fontWeight: "500", color: C.ink },
  toggleDesc: { fontSize: 12, color: C.muted, marginTop: 2 },
  infoCard: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: C.line,
  },
  infoText: { color: C.muted, fontSize: 13, lineHeight: 20 },
  actionItem: {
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
  actionLabel: { fontSize: 14, fontWeight: "500", color: C.ink },
  deleteBtn: {
    marginTop: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(251,91,107,0.3)",
    paddingVertical: 14,
    alignItems: "center",
  },
  deleteText: { color: C.danger, fontSize: 14, fontWeight: "600" },
});
