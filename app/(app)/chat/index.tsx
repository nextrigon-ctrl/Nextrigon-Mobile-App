import React, { useState, useEffect } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";
import { apiFetch } from "@/lib/auth-client";
import { C, Avatar } from "@/components/ui";

type ChatItem = {
  matchId: string;
  conversationId: string | null;
  name: string;
  image: string | null;
  initials: string;
  grad: [string, string];
  lastMessage: string | null;
  lastMessageAt: string | null;
};

function timeAgo(iso: string | null) {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `${min}m`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

export default function ChatListScreen() {
  const [chats, setChats] = useState<ChatItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/match/matches")
      .then(r => r.ok ? r.json() : [])
      .then(setChats)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>Conversas</Text>
        <Text style={styles.subtitle}>Negocie e feche dentro da plataforma</Text>
      </View>

      {loading ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Carregando conversas...</Text>
        </View>
      ) : chats.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={{ fontSize: 40 }}>💬</Text>
          <Text style={styles.emptyTitle}>Nenhuma conversa ainda</Text>
          <Text style={styles.emptyText}>Quando você fizer um match, a conversa aparecerá aqui.</Text>
          <TouchableOpacity onPress={() => router.push("/(app)/match")} style={styles.matchBtn}>
            <Text style={styles.matchBtnText}>Ir para Match</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={chats}
          keyExtractor={item => item.matchId}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8, paddingBottom: 16 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => {
                if (!item.conversationId) return;
                router.push({
                  pathname: "/(app)/chat/[id]",
                  params: {
                    id: item.conversationId,
                    name: item.name,
                    initials: item.initials,
                    grad: JSON.stringify(item.grad),
                  },
                });
              }}
              activeOpacity={0.8}
              style={styles.chatRow}
            >
              <Avatar initials={item.initials} grad={item.grad} size={48} />
              <View style={styles.chatInfo}>
                <View style={styles.chatTopRow}>
                  <Text style={styles.chatName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.chatTime}>{timeAgo(item.lastMessageAt)}</Text>
                </View>
                <Text style={styles.chatLast} numberOfLines={1}>
                  {item.lastMessage ?? "Nenhuma mensagem ainda"}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  title: { fontSize: 22, fontWeight: "700", color: C.ink },
  subtitle: { fontSize: 13, color: C.muted, marginTop: 2 },
  emptyState: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, paddingHorizontal: 32 },
  emptyTitle: { fontSize: 17, fontWeight: "700", color: C.ink },
  emptyText: { fontSize: 13, color: C.muted, textAlign: "center", lineHeight: 20 },
  matchBtn: { marginTop: 8, borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 10 },
  matchBtnText: { color: C.muted, fontSize: 13, fontWeight: "600" },
  chatRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "rgba(255,255,255,0.045)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    borderRadius: 18,
    padding: 12,
  },
  chatInfo: { flex: 1, minWidth: 0 },
  chatTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  chatName: { flex: 1, fontWeight: "600", color: C.ink, fontSize: 14 },
  chatTime: { fontSize: 11, color: C.dim, flexShrink: 0 },
  chatLast: { fontSize: 12, color: C.muted, marginTop: 2 },
});
