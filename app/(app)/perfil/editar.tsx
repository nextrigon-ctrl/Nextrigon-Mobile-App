import React, { useState, useEffect } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/auth-client";
import { C, IconChevron } from "@/components/ui";

const AREAS = ["Civil", "Penal", "Trabalhista", "Tributário", "Empresarial", "Família", "Consumidor", "Outro"];
const UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];

export default function EditarPerfilScreen() {
  const { data: session } = useSession();
  const [bio, setBio] = useState("");
  const [objective, setObjective] = useState("");
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [city, setCity] = useState("");
  const [uf, setUf] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    setLoading(true);
    try {
      const res = await apiFetch("/api/perfil");
      if (res.ok) {
        const data = await res.json();
        setBio(data.bio ?? "");
        setObjective(data.objective ?? "");
        setSelectedAreas(data.areas ?? []);
        setCity(data.city ?? "");
        setUf(data.uf ?? "");
      }
    } catch {} finally { setLoading(false); }
  }

  async function handleSave() {
    setSaving(true);
    try {
      await apiFetch("/api/perfil", {
        method: "PATCH",
        body: JSON.stringify({ bio, objective, areas: selectedAreas, city, uf }),
      });
      Alert.alert("Perfil salvo!", "Suas informações foram atualizadas.");
      router.back();
    } catch {
      Alert.alert("Erro", "Não foi possível salvar. Tente novamente.");
    } finally { setSaving(false); }
  }

  function toggleArea(a: string) {
    setSelectedAreas(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a]);
  }

  if (loading) {
    return (
      <View style={[styles.root, { alignItems: "center", justifyContent: "center" }]}>
        <ActivityIndicator color={C.brand} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <IconChevron size={20} color={C.muted} />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Editar perfil</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Sobre mim</Text>
        <TextInput
          style={[styles.input, { height: 90, textAlignVertical: "top" }]}
          placeholder="Conte um pouco sobre você e sua atuação..."
          placeholderTextColor={C.dim}
          value={bio}
          onChangeText={setBio}
          multiline
          maxLength={500}
        />

        <Text style={[styles.label, { marginTop: 20 }]}>Áreas de atuação</Text>
        <View style={styles.tagsRow}>
          {AREAS.map(a => {
            const active = selectedAreas.includes(a);
            return (
              <TouchableOpacity key={a} onPress={() => toggleArea(a)} activeOpacity={0.8}>
                {active ? (
                  <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.tagActive}>
                    <Text style={styles.tagActiveText}>{a}</Text>
                  </LinearGradient>
                ) : (
                  <View style={styles.tagInactive}>
                    <Text style={styles.tagInactiveText}>{a}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.label, { marginTop: 20 }]}>Cidade</Text>
        <TextInput style={styles.input} placeholder="São Paulo" placeholderTextColor={C.dim} value={city} onChangeText={setCity} />

        <Text style={[styles.label, { marginTop: 16 }]}>Estado (UF)</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 4 }}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {UFS.map(u => (
              <TouchableOpacity key={u} onPress={() => setUf(u)} activeOpacity={0.8}>
                {uf === u ? (
                  <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.ufBtnActive}>
                    <Text style={styles.ufBtnTextActive}>{u}</Text>
                  </LinearGradient>
                ) : (
                  <View style={styles.ufBtn}>
                    <Text style={styles.ufBtnText}>{u}</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        <TouchableOpacity onPress={handleSave} disabled={saving} activeOpacity={0.85} style={{ marginTop: 28 }}>
          <LinearGradient colors={["#fb923c", "#ea580c"]} style={[styles.saveBtn, saving && { opacity: 0.5 }]}>
            {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Salvar alterações</Text>}
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12, borderBottomWidth: 1, borderColor: C.line },
  backBtn: { padding: 4 },
  topBarTitle: { fontSize: 16, fontWeight: "700", color: C.ink },
  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40 },
  label: { fontSize: 12, fontWeight: "700", color: C.muted, marginBottom: 8 },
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
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tagActive: { borderRadius: 99, paddingHorizontal: 14, paddingVertical: 6 },
  tagActiveText: { color: "#fff", fontSize: 13, fontWeight: "600" },
  tagInactive: { borderRadius: 99, borderWidth: 1, borderColor: C.line, backgroundColor: "rgba(255,255,255,0.05)", paddingHorizontal: 14, paddingVertical: 6 },
  tagInactiveText: { color: C.muted, fontSize: 13 },
  ufBtn: { borderRadius: 8, borderWidth: 1, borderColor: C.line, backgroundColor: "rgba(255,255,255,0.05)", paddingHorizontal: 12, paddingVertical: 6 },
  ufBtnText: { color: C.muted, fontSize: 12, fontWeight: "500" },
  ufBtnActive: { borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  ufBtnTextActive: { color: "#fff", fontSize: 12, fontWeight: "700" },
  saveBtn: { borderRadius: 16, paddingVertical: 16, alignItems: "center" },
  saveBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
