import React, { useState, useRef } from "react";
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  StyleSheet, KeyboardAvoidingView, Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, router } from "expo-router";
import { C, Avatar, IconChevron } from "@/components/ui";

type Message = { id: string; mine: boolean; text: string; time: string };

const MOCK_MSGS: Message[] = [
  { id: "1", mine: false, text: "Olá! Tudo bem? Vi seu perfil e acho que podemos colaborar.", time: "09:30" },
  { id: "2", mine: true, text: "Oi! Com certeza, estou aberto a parcerias nessa área.", time: "09:32" },
  { id: "3", mine: false, text: "Claro. Segue a proposta para análise.", time: "09:42" },
];

export default function ChatDetailScreen() {
  const { id, name, initials, grad } = useLocalSearchParams<{ id: string; name: string; initials: string; grad: string }>();
  const parsedGrad: [string, string] = grad ? JSON.parse(grad) : ["#fb923c", "#ea580c"];
  const [messages, setMessages] = useState<Message[]>(MOCK_MSGS);
  const [text, setText] = useState("");
  const listRef = useRef<FlatList>(null);

  function send() {
    if (!text.trim()) return;
    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;
    setMessages(prev => [...prev, { id: Date.now().toString(), mine: true, text: text.trim(), time }]);
    setText("");
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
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
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.mine ? styles.bubbleMine : styles.bubbleTheirs]}>
            {item.mine ? (
              <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.bubbleInner}>
                <Text style={styles.bubbleTextMine}>{item.text}</Text>
                <Text style={styles.bubbleTime}>{item.time}</Text>
              </LinearGradient>
            ) : (
              <View style={[styles.bubbleInner, styles.bubbleInnerTheirs]}>
                <Text style={styles.bubbleTextTheirs}>{item.text}</Text>
                <Text style={[styles.bubbleTime, { color: C.dim }]}>{item.time}</Text>
              </View>
            )}
          </View>
        )}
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
        <TouchableOpacity onPress={send} disabled={!text.trim()} activeOpacity={0.8}>
          <LinearGradient
            colors={["#fb923c", "#ea580c"]}
            style={[styles.sendBtn, !text.trim() && { opacity: 0.4 }]}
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
