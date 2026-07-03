import React, { useState, useEffect } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, FlatList,
  TextInput, Modal, ActivityIndicator, Alert, ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { C, IconLayers, IconTrash } from "@/components/ui";
import { apiFetch } from "@/lib/auth-client";

const AREAS = ["Civil", "Penal", "Trabalhista", "Tributário", "Empresarial", "Família", "Consumidor", "Outro"];

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  ativo: { bg: "rgba(234,88,12,0.15)", text: C.brand },
  concluido: { bg: "rgba(45,212,127,0.15)", text: C.success },
  inativo: { bg: C.line, text: C.dim },
};

type Project = { id: string; titulo: string; descricao?: string | null; area?: string | null; progresso: number; status: string };

export default function ProjetosScreen() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [area, setArea] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  useEffect(() => { loadProjects(); }, []);

  async function loadProjects() {
    try {
      const res = await apiFetch("/api/projetos");
      if (res.ok) setProjects(await res.json());
    } catch {} finally { setLoading(false); }
  }

  function resetForm() { setTitulo(""); setDescricao(""); setArea(""); }

  async function handleCreate() {
    if (!titulo.trim()) return;
    setSaving(true);
    try {
      const res = await apiFetch("/api/projetos", {
        method: "POST",
        body: JSON.stringify({ titulo, descricao, area }),
      });
      if (res.ok) {
        const novo = await res.json();
        setProjects(prev => [novo, ...prev]);
      }
      resetForm();
      setModal(false);
    } finally { setSaving(false); }
  }

  async function handleDelete(id: string) {
    if (confirmDelete !== id) { setConfirmDelete(id); return; }
    setProjects(prev => prev.filter(p => p.id !== id));
    setConfirmDelete(null);
    try {
      await apiFetch(`/api/projetos/${id}`, { method: "DELETE" });
    } catch { await loadProjects(); }
  }

  async function handleProgress(id: string, delta: number) {
    const p = projects.find(x => x.id === id);
    if (!p) return;
    const novo = Math.max(0, Math.min(100, p.progresso + delta));
    const status = novo === 100 ? "concluido" : "ativo";
    setProjects(prev => prev.map(x => x.id === id ? { ...x, progresso: novo, status } : x));
    try {
      await apiFetch(`/api/projetos/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ progresso: novo, status }),
      });
    } catch { await loadProjects(); }
  }

  const statusLabel = (p: Project) => {
    if (p.status === "concluido") return "Concluído";
    if (p.status === "inativo") return "Inativo";
    if (p.progresso === 0) return "Início";
    return "Em andamento";
  };

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Projetos</Text>
          <Text style={styles.subtitle}>Acompanhe o andamento de cada caso</Text>
        </View>
        <TouchableOpacity onPress={() => setModal(true)} activeOpacity={0.85}>
          <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.addBtn}>
            <Text style={styles.addBtnText}>+</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator color={C.brand} size="large" />
        </View>
      ) : (
        <FlatList
          data={projects}
          keyExtractor={p => p.id}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 12, paddingBottom: 24 }}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <IconLayers size={40} color={C.dim} />
              <Text style={styles.emptyText}>Nenhum projeto ainda.{"\n"}Crie o primeiro clicando em +</Text>
            </View>
          }
          renderItem={({ item: p }) => {
            const sc = STATUS_COLORS[p.status] ?? STATUS_COLORS.ativo;
            return (
              <View style={styles.projectCard}>
                <View style={styles.projectTop}>
                  <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.projectIcon}>
                    <IconLayers size={20} color="#fff" />
                  </LinearGradient>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.projectTitle} numberOfLines={1}>{p.titulo}</Text>
                    {p.area && <Text style={styles.projectArea} numberOfLines={1}>{p.area}{p.descricao ? ` · ${p.descricao}` : ""}</Text>}
                  </View>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
                      <Text style={[styles.statusText, { color: sc.text }]}>{statusLabel(p)}</Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleDelete(p.id)}
                      style={[styles.deleteBtn, confirmDelete === p.id && { backgroundColor: C.danger }]}
                    >
                      <IconTrash size={15} color={confirmDelete === p.id ? "#fff" : C.danger} />
                    </TouchableOpacity>
                  </View>
                </View>

                {confirmDelete === p.id && (
                  <View style={styles.confirmRow}>
                    <Text style={{ color: C.danger, fontSize: 12, fontWeight: "500" }}>Confirmar exclusão?</Text>
                    <View style={{ flexDirection: "row", gap: 12 }}>
                      <TouchableOpacity onPress={() => handleDelete(p.id)}>
                        <Text style={{ color: C.danger, fontWeight: "700", fontSize: 12 }}>Sim</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => setConfirmDelete(null)}>
                        <Text style={{ color: C.dim, fontSize: 12 }}>Não</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

                <View style={{ marginTop: 14 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <Text style={styles.progressLabel}>Progresso</Text>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                      <TouchableOpacity
                        onPress={() => handleProgress(p.id, -25)}
                        disabled={p.progresso === 0}
                        style={[styles.progressStepBtn, p.progresso === 0 && { opacity: 0.3 }]}
                      >
                        <Text style={styles.progressStepText}>−</Text>
                      </TouchableOpacity>
                      <Text style={styles.progressValue}>{p.progresso}%</Text>
                      <TouchableOpacity
                        onPress={() => handleProgress(p.id, 25)}
                        disabled={p.progresso === 100}
                        style={[styles.progressStepBtn, p.progresso === 100 && { opacity: 0.3 }]}
                      >
                        <Text style={styles.progressStepText}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                  <View style={styles.progressTrack}>
                    <LinearGradient colors={["#fb923c", "#ea580c"]} style={[styles.progressFill, { width: `${p.progresso}%` as any }]} />
                  </View>
                </View>
              </View>
            );
          }}
        />
      )}

      {/* Modal criar projeto */}
      <Modal visible={modal} animationType="slide" transparent onRequestClose={() => { setModal(false); resetForm(); }}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Novo projeto</Text>
              <TouchableOpacity onPress={() => { setModal(false); resetForm(); }}>
                <Text style={{ color: C.dim, fontSize: 22 }}>×</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalLabel}>Título do caso</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Ex.: Defesa Criminal – Inquérito 1234/25"
                placeholderTextColor={C.dim}
                value={titulo}
                onChangeText={setTitulo}
                autoFocus
              />

              <Text style={[styles.modalLabel, { marginTop: 16 }]}>Área</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 4 }}>
                {AREAS.map(a => (
                  <TouchableOpacity key={a} onPress={() => setArea(a)} activeOpacity={0.8}>
                    {area === a ? (
                      <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.areaTagActive}>
                        <Text style={styles.areaTagTextActive}>{a}</Text>
                      </LinearGradient>
                    ) : (
                      <View style={styles.areaTag}>
                        <Text style={styles.areaTagText}>{a}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.modalLabel, { marginTop: 16 }]}>Descrição (opcional)</Text>
              <TextInput
                style={[styles.modalInput, { height: 70, textAlignVertical: "top" }]}
                placeholder="Detalhes do caso..."
                placeholderTextColor={C.dim}
                value={descricao}
                onChangeText={setDescricao}
                multiline
              />

              <TouchableOpacity onPress={handleCreate} disabled={!titulo.trim() || saving} activeOpacity={0.85} style={{ marginTop: 20 }}>
                <LinearGradient colors={["#fb923c", "#ea580c"]} style={[styles.modalCreateBtn, (!titulo.trim() || saving) && { opacity: 0.5 }]}>
                  {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.modalCreateBtnText}>Criar projeto</Text>}
                </LinearGradient>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  title: { fontSize: 22, fontWeight: "700", color: C.ink },
  subtitle: { fontSize: 13, color: C.muted, marginTop: 2 },
  addBtn: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  addBtnText: { color: "#fff", fontSize: 24, fontWeight: "700", lineHeight: 28 },
  emptyBox: { alignItems: "center", paddingVertical: 60, gap: 12 },
  emptyText: { color: C.muted, fontSize: 13, textAlign: "center", lineHeight: 20 },
  projectCard: { backgroundColor: "rgba(255,255,255,0.065)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", borderRadius: 22, padding: 16 },
  projectTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  projectIcon: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  projectTitle: { fontWeight: "600", color: C.ink, fontSize: 15 },
  projectArea: { color: C.muted, fontSize: 12, marginTop: 2 },
  statusBadge: { borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 11, fontWeight: "600" },
  deleteBtn: { width: 32, height: 32, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.045)", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.07)" },
  confirmRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "rgba(251,91,107,0.10)", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, marginTop: 10 },
  progressLabel: { color: C.dim, fontSize: 12 },
  progressValue: { color: C.ink, fontSize: 12, fontWeight: "600", width: 34, textAlign: "center" },
  progressStepBtn: { width: 24, height: 24, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.045)", borderWidth: 1, borderColor: "rgba(255,255,255,0.07)", alignItems: "center", justifyContent: "center" },
  progressStepText: { color: C.dim, fontSize: 14, fontWeight: "700", lineHeight: 16 },
  progressTrack: { height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.08)", marginTop: 6, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 3 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" },
  modalBox: { backgroundColor: C.bg2, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, maxHeight: "80%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: "700", color: C.ink },
  modalLabel: { fontSize: 12, fontWeight: "700", color: C.muted, marginBottom: 8 },
  modalInput: { backgroundColor: "rgba(255,255,255,0.045)", borderWidth: 1, borderColor: "rgba(255,255,255,0.07)", borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14, color: C.ink, fontSize: 14 },
  areaTag: { borderRadius: 99, borderWidth: 1, borderColor: C.line, backgroundColor: "rgba(255,255,255,0.05)", paddingHorizontal: 14, paddingVertical: 6 },
  areaTagText: { color: C.muted, fontSize: 13 },
  areaTagActive: { borderRadius: 99, paddingHorizontal: 14, paddingVertical: 6 },
  areaTagTextActive: { color: "#fff", fontSize: 13, fontWeight: "600" },
  modalCreateBtn: { borderRadius: 16, paddingVertical: 16, alignItems: "center" },
  modalCreateBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
