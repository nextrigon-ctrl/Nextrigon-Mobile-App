import React from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";
import { CHATS } from "@/lib/chat-data";
import { C, Avatar } from "@/components/ui";

export default function ChatListScreen() {
  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>Conversas</Text>
        <Text style={styles.subtitle}>Negocie e feche dentro da plataforma</Text>
      </View>

      <FlatList
        data={CHATS}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8, paddingBottom: 16 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => router.push({ pathname: "/(app)/chat/[id]", params: { id: item.id, name: item.name, initials: item.initials, grad: JSON.stringify(item.grad) } })}
            activeOpacity={0.8}
            style={styles.chatRow}
          >
            <Avatar initials={item.initials} grad={item.grad} size={48} />
            <View style={styles.chatInfo}>
              <View style={styles.chatTopRow}>
                <Text style={styles.chatName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.chatTime}>{item.time}</Text>
              </View>
              <Text style={styles.chatLast} numberOfLines={1}>{item.last}</Text>
            </View>
            {item.unread > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadText}>{item.unread}</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  title: { fontSize: 22, fontWeight: "700", color: C.ink },
  subtitle: { fontSize: 13, color: C.muted, marginTop: 2 },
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
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: C.brand,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  unreadText: { color: "#fff", fontSize: 11, fontWeight: "700" },
});
