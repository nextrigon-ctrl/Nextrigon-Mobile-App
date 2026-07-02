import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  StyleSheet, KeyboardAvoidingView, Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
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

  async function send() {
    const trimmed = text.trim();
    if (!trimmed || sending || !convId) return;
    setSending(true);
    setText("");

    const optimistic: MsgType = {
      id: `opt-${Date.now()}`,
      senderId: myId ?? "__me__",
      type: "text",
      content: trimmed,
      fileUrl: null,
      createdAt: new Date().toISOString(),
    };
    setMessages(prev => [...prev, optimistic]);

    try {
      await apiFetch(`/api/chat/${convId}/messages`, {
        method: "POST",
        body: JSON.stringify({ type: "text", content: trimmed }),
      });
      await fetchMessages();
    } catch {}
    setSending(false);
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
});
