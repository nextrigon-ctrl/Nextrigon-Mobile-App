import React, { useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform, Image } from "react-native";
import { Tabs, router, usePathname } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSession } from "@/lib/auth-client";
import { C, IconBell, IconSliders } from "@/components/ui";

/* ---------- Tab bar item ---------- */
const NAV = [
  { name: "match",    label: "Match",    emoji: "🤝", href: "/(app)/match" },
  { name: "projetos", label: "Projetos", emoji: "📋", href: "/(app)/projetos" },
  { name: "chat",     label: "Chat",     emoji: "💬", href: "/(app)/chat" },
  { name: "perfil",   label: "Perfil",   emoji: "👤", href: "/(app)/perfil" },
];

function CustomTabBar({ state }: { state: any }) {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();

  return (
    <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {NAV.map((item) => {
        const active = pathname.startsWith(`/${item.name}`) || pathname === `/${item.name}`;
        return (
          <TouchableOpacity
            key={item.name}
            onPress={() => router.push(item.href as any)}
            style={styles.tabItem}
            activeOpacity={0.75}
          >
            <View style={[styles.tabIconWrap, active && styles.tabIconWrapActive]}>
              <Text style={styles.tabEmoji}>{item.emoji}</Text>
            </View>
            <Text style={[styles.tabLabel, active ? styles.tabLabelActive : styles.tabLabelInactive]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

/* ---------- App Header ---------- */
function AppHeader() {
  return (
    <View style={styles.header}>
      <View style={styles.logoBox}>
        <Image source={require("../../assets/logo.png")} style={styles.logoImg} resizeMode="cover" />
      </View>
      <View style={styles.headerCenter}>
        <Text style={styles.headerTitle}>NEXTRIGON</Text>
        <Text style={styles.headerSubtitle}>CONECTA · COLABORA</Text>
      </View>
      <TouchableOpacity style={styles.headerBtn}>
        <IconSliders size={20} color={C.muted} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.headerBtn}>
        <IconBell size={20} color={C.muted} />
        <View style={styles.bellDot} />
      </TouchableOpacity>
    </View>
  );
}

export default function AppLayout() {
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/(auth)/login");
    }
  }, [session, isPending]);

  if (isPending || !session) return null;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <AppHeader />
      <Tabs
        screenOptions={{ headerShown: false }}
        tabBar={(props) => <CustomTabBar {...props} />}
      >
        <Tabs.Screen name="match" />
        <Tabs.Screen name="projetos" />
        <Tabs.Screen name="chat" />
        <Tabs.Screen name="perfil" />
        <Tabs.Screen name="verificacao" options={{ href: null }} />
        <Tabs.Screen name="oportunidades" options={{ href: null }} />
        <Tabs.Screen name="ranking" options={{ href: null }} />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
    backgroundColor: "rgba(7,12,24,0.85)",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.04)",
  },
  logoBox: { width: 36, height: 36, borderRadius: 10, overflow: "hidden", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)" },
  logoImg: { width: "100%", height: "100%" },
  headerCenter: { flex: 1 },
  headerTitle: { fontSize: 14, fontWeight: "900", color: C.ink, letterSpacing: 2 },
  headerSubtitle: { fontSize: 9, fontWeight: "600", color: C.dim, letterSpacing: 3 },
  headerBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.045)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    alignItems: "center",
    justifyContent: "center",
  },
  bellDot: { position: "absolute", top: 7, right: 7, width: 8, height: 8, borderRadius: 4, backgroundColor: C.brand },
  tabBar: {
    flexDirection: "row",
    backgroundColor: "rgba(11,19,34,0.95)",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 10,
    borderTopWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
  },
  tabItem: { flex: 1, alignItems: "center", gap: 4 },
  tabIconWrap: { width: 48, height: 36, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  tabIconWrapActive: { backgroundColor: "rgba(234,88,12,0.25)" },
  tabEmoji: { fontSize: 22 },
  tabLabel: { fontSize: 10, fontWeight: "500" },
  tabLabelActive: { color: C.ink },
  tabLabelInactive: { color: C.dim },
});
