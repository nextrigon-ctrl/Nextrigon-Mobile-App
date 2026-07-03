import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  StyleSheet, KeyboardAvoidingView, Platform, Alert, ActivityIndicator, Linking,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import { useLocalSearchParams, router } from "expo-router";
import { apiFetch, useSession } from "@/lib/auth-client";
import { C, Avatar, IconChevron } from "@/components/ui";

type MsgType = { id: string; senderId: string; type: string; content: string | null; fileUrl: string | null; createdAt: string };

export default function ChatDetailScreen() {
  const { id: convId, name, initials, grad } = useLocalSearchParams<{ id: string; name: string; initials: string; grad: string }>();
  const parsedGrad: [string, string] = grad ? JSON.parse(grad) : ["#fb923c", "#ea580c"];
  const { data: session } = useSession();
  const myId = session?.user?.id;

  const [messages, setMessages] = useState<MsgType[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const listRef = useRef<FlatList>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchMessages = useCallback(async () => {
    if (!convId) return;
    try {
      const res = await apiFetch(`/api/chat/${convId}/messages`);
      if (res.ok) {
        const data: MsgType[] = await res.json();
        setMessages(data);
      }
    } catch {}
  }, [convId]);

  useEffect(() => {
    fetchMessages();
    pollRef.current = setInterval(fetchMessages, 3000);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [fetchMessages]);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages]);

  async function sendMessage(content?: string, fileUrl?: string, type: string = "text") {
    if (!convId) return;
    const optimistic: MsgType = {
      id: `opt-${Date.now()}`,
      senderId: myId ?? "__me__",
      type,
      content: content ?? null,
      fileUrl: fileUrl ?? null,
      createdAt: new Date().toISOString(),
    };
    setMessages(prev => [...prev, optimistic]);
    try {
      await apiFetch(`/api/chat/${convId}/messages`, {
        method: "POST",
        body: JSON.stringify({ type, content, fileUrl }),
      });
      await fetchMessages();
    } catch {}
  }

  async function send() {
    const trimmed = text.trim();
    if (!trimmed || sending || !convId) return;
    setSending(true);
    setText("");
    await sendMessage(trimmed);
    setSending(false);
  }

  function handleAttach() {
    Alert.alert(
      "Anexar",
      "O que deseja enviar?",
      [
        { text: "Tirar foto", onPress: () => attachImage("camera") },
        { text: "Foto da galeria", onPress: () => attachImage("library") },
        { text: "Documento", onPress: attachDocument },
        { text: "Cancelar", style: "cancel" },
      ]
    );
  }

  async function attachImage(source: "camera" | "library") {
    let result: ImagePicker.ImagePickerResult;
    if (source === "camera") {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert("Permissão necessária", "Autorize o acesso à câmera para tirar a foto.");
        return;
      }
      result = await ImagePicker.launchCameraAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7, base64: true });
    } else {
      result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7, base64: true });
    }
    if (result.canceled) return;

    setUploading(true);
    try {
      const asset = result.assets[0];
      const dataUri = `data:image/jpeg;base64,${asset.base64}`;
      const res = await apiFetch("/api/upload", {
        method: "POST",
        body: JSON.stringify({ type: "avatar", data: dataUri, mime: "image/jpeg" }),
      });
      const data = await res.json();
      if (res.ok && data.url) {
        await sendMessage(asset.fileName ?? "foto.jpg", data.url, "file");
      } else {
        Alert.alert("Erro", "Não foi possível enviar a foto.");
      }
    } catch {
      Alert.alert("Erro", "Sem conexão. Tente novamente.");
    } finally {
      setUploading(false);
    }
  }

  async function attachDocument() {
    const result = await DocumentPicker.getDocumentAsync({
      type: ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
    });
    if (result.canceled) return;

    setUploading(true);
    try {
      const file = result.assets[0];
      const base64 = await FileSystem.readAsStringAsync(file.uri, { encoding: FileSystem.EncodingType.Base64 });
      const dataUri = `data:${file.mimeType ?? "application/octet-stream"};base64,${base64}`;
      const res = await apiFetch("/api/upload", {
        method: "POST",
        body: JSON.stringify({ type: "doc", data: dataUri, mime: file.mimeType ?? "application/octet-stream" }),
      });
      const data = await res.json();
      if (res.ok && data.url) {
        await sendMessage(file.name, data.url, "file");
      } else {
        Alert.alert("Erro", "Não foi possível enviar o documento.");
      }
    } catch {
      Alert.alert("Erro", "Sem conexão. Tente novamente.");
    } finally {
      setUploading(false);
    }
  }

  function isMe(senderId: string) {
    if (myId) return senderId === myId;
    return senderId === "__me__";
  }

  function formatTime(iso: string) {
    const d = new Date(iso);
    return `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={0}>
      {/* header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <IconChevron size={20} color={C.muted} />
        </TouchableOpacity>
        <Avatar initials={initials ?? "??"} grad={parsedGrad} size={36} />
        <Text style={styles.headerName} numberOfLines={1}>{name ?? "Conversa"}</Text>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={m => m.id}
        contentContainerStyle={{ padding: 16, gap: 10 }}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
        ListEmptyComponent={
          <Text style={{ color: C.dim, fontSize: 12, textAlign: "center", marginTop: 40 }}>
            Nenhuma mensagem ainda. Diga olá!
          </Text>
        }
        renderItem={({ item }) => {
          const mine = isMe(item.senderId);
          if (item.type === "file" && item.fileUrl) {
            const name = item.content ?? "Arquivo";
            const ext = (name.split(".").pop() ?? "FILE").toUpperCase();
            return (
              <TouchableOpacity
                onPress={() => Linking.openURL(item.fileUrl!)}
                style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs, styles.fileBubble]}
                activeOpacity={0.8}
              >
                <View style={styles.fileIcon}><Text style={styles.fileIconText}>{ext}</Text></View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.fileName} numberOfLines={1}>{name}</Text>
                  <Text style={styles.fileHint}>Toque para abrir</Text>
                </View>
              </TouchableOpacity>
            );
          }
          return (
            <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}>
              {mine ? (
                <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.bubbleInner}>
                  <Text style={styles.bubbleTextMine}>{item.content}</Text>
                  <Text style={styles.bubbleTime}>{formatTime(item.createdAt)}</Text>
                </LinearGradient>
              ) : (
                <View style={[styles.bubbleInner, styles.bubbleInnerTheirs]}>
                  <Text style={styles.bubbleTextTheirs}>{item.content}</Text>
                  <Text style={[styles.bubbleTime, { color: C.dim }]}>{formatTime(item.createdAt)}</Text>
                </View>
              )}
            </View>
          );
        }}
      />

      {/* input */}
      <View style={styles.inputBar}>
        <TouchableOpacity onPress={handleAttach} disabled={uploading} style={styles.attachBtn} activeOpacity={0.7}>
          {uploading ? <ActivityIndicator size="small" color={C.dim} /> : <Text style={styles.attachIcon}>📎</Text>}
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          placeholder="Mensagem..."
          placeholderTextColor={C.dim}
          value={text}
          onChangeText={setText}
          multiline
          maxLength={1000}
        />
        <TouchableOpacity onPress={send} disabled={!text.trim() || sending} activeOpacity={0.8}>
          <LinearGradient
            colors={["#fb923c", "#ea580c"]}
            style={[styles.sendBtn, (!text.trim() || sending) && { opacity: 0.4 }]}
          >
            <Text style={styles.sendIcon}>↑</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderColor: C.line,
  },
  backBtn: { padding: 4 },
  headerName: { flex: 1, fontSize: 15, fontWeight: "700", color: C.ink },
  bubble: { maxWidth: "80%" },
  bubbleMine: { alignSelf: "flex-end" },
  bubbleTheirs: { alignSelf: "flex-start" },
  bubbleInner: { borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
  bubbleInnerTheirs: { backgroundColor: "rgba(255,255,255,0.065)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)" },
  bubbleTextMine: { color: "#fff", fontSize: 14, lineHeight: 20 },
  bubbleTextTheirs: { color: C.ink, fontSize: 14, lineHeight: 20 },
  bubbleTime: { fontSize: 10, color: "rgba(255,255,255,0.6)", marginTop: 4, alignSelf: "flex-end" },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: C.line,
    backgroundColor: C.bg2,
  },
  input: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.045)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: C.ink,
    fontSize: 14,
    maxHeight: 120,
  },
  sendBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  sendIcon: { color: "#fff", fontSize: 18, fontWeight: "700" },
  attachBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  attachIcon: { fontSize: 20 },
  fileBubble: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "rgba(255,255,255,0.065)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", borderRadius: 18, paddingHorizontal: 12, paddingVertical: 10, maxWidth: "78%" },
  fileIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: C.brand, alignItems: "center", justifyContent: "center" },
  fileIconText: { color: "#fff", fontSize: 10, fontWeight: "700" },
  fileName: { color: C.ink, fontSize: 13, fontWeight: "600" },
  fileHint: { color: C.dim, fontSize: 11, marginTop: 1 },
});
