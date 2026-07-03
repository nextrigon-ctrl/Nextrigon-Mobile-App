import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { C, IconChevron, IconCheck } from "@/components/ui";
import { apiFetch } from "@/lib/auth-client";

const UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];

type Resultado = { valido: boolean; nome?: string; mensagem: string };

export default function VerificacaoScreen() {
  const [oabNumber, setOabNumber] = useState("");
  const [oabUf, setOabUf] = useState("SP");
  const [docUri, setDocUri] = useState<string | null>(null);
  const [docBase64, setDocBase64] = useState<string | null>(null);
  const [selfieUri, setSelfieUri] = useState<string | null>(null);
  const [selfieBase64, setSelfieBase64] = useState<string | null>(null);
  const [loading, setSaving] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  async function pickImage(type: "doc" | "selfie") {
    Alert.alert(
      type === "selfie" ? "Selfie" : "Documento",
      "Como deseja enviar a foto?",
      [
        { text: "Tirar foto", onPress: () => captureImage(type, "camera") },
        { text: "Escolher da galeria", onPress: () => captureImage(type, "library") },
        { text: "Cancelar", style: "cancel" },
      ]
    );
  }

  async function captureImage(type: "doc" | "selfie", source: "camera" | "library") {
    let result: ImagePicker.ImagePickerResult;
    if (source === "camera") {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert("Permissão necessária", "Autorize o acesso à câmera para tirar a foto.");
        return;
      }
      result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        base64: true,
        cameraType: type === "selfie" ? ImagePicker.CameraType.front : ImagePicker.CameraType.back,
      });
    } else {
      result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8, base64: true });
    }
    if (!result.canceled) {
      const asset = result.assets[0];
      const dataUri = `data:image/jpeg;base64,${asset.base64}`;
      if (type === "doc") { setDocUri(asset.uri); setDocBase64(dataUri); }
      else { setSelfieUri(asset.uri); setSelfieBase64(dataUri); }
    }
  }

  async function handleSubmit() {
    if (!oabNumber.trim() || !oabUf.trim()) { Alert.alert("Atenção", "Informe o número e a seccional da OAB."); return; }
    if (!docBase64) { Alert.alert("Atenção", "Envie a foto da sua carteira OAB."); return; }
    if (!selfieBase64) { Alert.alert("Atenção", "Tire uma selfie para validação."); return; }
    setSaving(true);
    try {
      await apiFetch("/api/upload", {
        method: "POST",
        body: JSON.stringify({ type: "doc", data: docBase64, mime: "image/jpeg" }),
      });
      await apiFetch("/api/upload", {
        method: "POST",
        body: JSON.stringify({ type: "selfie", data: selfieBase64, mime: "image/jpeg" }),
      });

      const verRes = await apiFetch("/api/verificar-oab", {
        method: "POST",
        body: JSON.stringify({ oab_numero: oabNumber.trim(), oab_uf: oabUf }),
      });
      const data = await verRes.json();
      if (!verRes.ok) {
        Alert.alert("Erro", data.detail ?? "Não foi possível enviar. Tente novamente.");
        return;
      }
      setResultado(data);
    } catch { Alert.alert("Erro", "Sem conexão. Tente novamente."); }
    finally { setSaving(false); }
  }

  if (resultado) {
    return (
      <View style={[styles.root, { alignItems: "center", justifyContent: "center", padding: 32 }]}>
        {resultado.valido
          ? <IconCheck size={56} color={C.success} />
          : <Text style={{ fontSize: 48, color: C.danger }}>✕</Text>
        }
        <Text style={[styles.title, { marginTop: 20 }]}>
          {resultado.valido ? "OAB verificada!" : "Não encontrada"}
        </Text>
        {resultado.nome && <Text style={[styles.subtitle, { color: C.brand, fontWeight: "700" }]}>{resultado.nome}</Text>}
        <Text style={[styles.subtitle, { textAlign: "center" }]}>{resultado.mensagem}</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 32, width: "100%" }}>
          <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.btn}>
            <Text style={styles.btnText}>Voltar ao perfil</Text>
          </LinearGradient>
        </TouchableOpacity>
        {!resultado.valido && (
          <TouchableOpacity onPress={() => setResultado(null)} style={{ marginTop: 12 }}>
            <Text style={{ color: C.dim, fontSize: 13 }}>Tentar novamente</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <IconChevron size={20} color={C.muted} />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Verificação OAB</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.desc}>
          Verifique sua inscrição OAB para ganhar o selo de advogado verificado e aumentar sua credibilidade na plataforma.
        </Text>

        <Text style={styles.label}>Número de inscrição OAB</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex.: 123456"
          placeholderTextColor={C.dim}
          value={oabNumber}
          onChangeText={setOabNumber}
          keyboardType="number-pad"
        />

        <Text style={[styles.label, { marginTop: 16 }]}>Seccional (UF)</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {UFS.map(u => (
              <TouchableOpacity key={u} onPress={() => setOabUf(u)} activeOpacity={0.8}>
                {oabUf === u ? (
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

        <Text style={[styles.label, { marginTop: 20 }]}>Documento (frente da carteira OAB)</Text>
        <TouchableOpacity onPress={() => pickImage("doc")} style={styles.uploadBtn} activeOpacity={0.75}>
          <Text style={styles.uploadBtnText}>{docUri ? "✓ Documento selecionado" : "Selecionar documento"}</Text>
        </TouchableOpacity>

        <Text style={[styles.label, { marginTop: 16 }]}>Selfie segurando o documento</Text>
        <TouchableOpacity onPress={() => pickImage("selfie")} style={styles.uploadBtn} activeOpacity={0.75}>
          <Text style={styles.uploadBtnText}>{selfieUri ? "✓ Selfie selecionada" : "Selecionar selfie"}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleSubmit}
          disabled={!oabNumber.trim() || !docBase64 || !selfieBase64 || loading}
          activeOpacity={0.85}
          style={{ marginTop: 28 }}
        >
          <LinearGradient
            colors={["#fb923c", "#ea580c"]}
            style={[styles.btn, (!oabNumber.trim() || !docBase64 || !selfieBase64 || loading) && { opacity: 0.4 }]}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Verificar OAB</Text>}
          </LinearGradient>
        </TouchableOpacity>

        <Text style={styles.footer}>
          Seus documentos são criptografados e usados exclusivamente para verificação.
        </Text>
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
  title: { fontSize: 26, fontWeight: "700", color: C.ink },
  subtitle: { fontSize: 14, color: C.muted, lineHeight: 22, marginTop: 8 },
  desc: { color: C.muted, fontSize: 13, lineHeight: 21, marginBottom: 24 },
  label: { fontSize: 12, fontWeight: "700", color: C.muted, marginBottom: 8 },
  input: { backgroundColor: "rgba(255,255,255,0.045)", borderWidth: 1, borderColor: "rgba(255,255,255,0.07)", borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14, color: C.ink, fontSize: 14 },
  ufBtn: { borderRadius: 8, borderWidth: 1, borderColor: C.line, backgroundColor: "rgba(255,255,255,0.05)", paddingHorizontal: 12, paddingVertical: 6 },
  ufBtnText: { color: C.muted, fontSize: 12, fontWeight: "500" },
  ufBtnActive: { borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  ufBtnTextActive: { color: "#fff", fontSize: 12, fontWeight: "700" },
  uploadBtn: { backgroundColor: "rgba(255,255,255,0.045)", borderWidth: 1, borderColor: "rgba(255,255,255,0.07)", borderRadius: 16, paddingVertical: 14, alignItems: "center" },
  uploadBtnText: { color: C.muted, fontSize: 14, fontWeight: "500" },
  btn: { borderRadius: 16, paddingVertical: 16, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  footer: { marginTop: 24, textAlign: "center", color: C.dim, fontSize: 11, lineHeight: 18 },
});
