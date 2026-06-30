import React, { useEffect, useState } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, router } from "expo-router";
import { C, Avatar, Stars, Tag, VerifiedBadge, IconChevron, IconPin } from "@/components/ui";
import { apiFetch } from "@/lib/auth-client";

type Profile = {
  userId: string;
  name: string;
  image?: string;
  bio?: string;
  areas?: string[];
  tags?: string[];
  city?: string;
  uf?: string;
  ratingAvg?: number;
  reviewsCount?: number;
  oabVerified?: boolean;
};

export default function UserProfileScreen() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    apiFetch(`/api/perfil/${userId}`)
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data) setProfile(data); })
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) {
    return (
      <View style={[styles.root, { alignItems: "center", justifyContent: "center" }]}>
        <ActivityIndicator color={C.brand} size="large" />
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={[styles.root, { alignItems: "center", justifyContent: "center", padding: 32 }]}>
        <TouchableOpacity onPress={() => router.back()} style={{ position: "absolute", top: 20, left: 16 }}>
          <IconChevron size={20} color={C.muted} />
        </TouchableOpacity>
        <Text style={{ color: C.muted, fontSize: 16 }}>Perfil não encontrado.</Text>
      </View>
    );
  }

  const initials = profile.name.split(" ").slice(0, 2).map(n => n[0]).join("").toUpperCase();

  return (
    <View style={styles.root}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <IconChevron size={20} color={C.muted} />
        </TouchableOpacity>
        <Text style={styles.topBarTitle} numberOfLines={1}>{profile.name}</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient colors={["rgba(234,88,12,0.15)", "transparent"]} style={styles.profileHeader}>
          <Avatar initials={initials} grad={["#fb923c", "#ea580c"]} size={88} />
          <Text style={styles.profileName}>{profile.name}</Text>
          {(profile.city || profile.uf) && (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <IconPin size={13} color={C.dim} />
              <Text style={styles.profileLocation}>{[profile.city, profile.uf].filter(Boolean).join(", ")}</Text>
            </View>
          )}
          {profile.oabVerified && <VerifiedBadge />}
          {(profile.ratingAvg !== undefined && profile.ratingAvg > 0) && (
            <Stars rating={profile.ratingAvg} reviews={profile.reviewsCount ?? 0} />
          )}
        </LinearGradient>

        {profile.bio && (
          <>
            <Text style={styles.sectionTitle}>Sobre</Text>
            <View style={styles.bioCard}>
              <Text style={styles.bioText}>{profile.bio}</Text>
            </View>
          </>
        )}

        {profile.areas && profile.areas.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Áreas de atuação</Text>
            <View style={styles.tagsRow}>
              {profile.areas.map(a => <Tag key={a}>{a}</Tag>)}
            </View>
          </>
        )}

        {/* CTA */}
        <TouchableOpacity activeOpacity={0.85} style={{ marginTop: 24 }}>
          <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.ctaBtn}>
            <Text style={styles.ctaBtnText}>💬 Enviar mensagem</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12, borderBottomWidth: 1, borderColor: C.line },
  backBtn: { padding: 4 },
  topBarTitle: { flex: 1, textAlign: "center", fontSize: 16, fontWeight: "700", color: C.ink },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  profileHeader: { alignItems: "center", paddingVertical: 28, gap: 10, borderRadius: 20, marginTop: 16 },
  profileName: { fontSize: 22, fontWeight: "700", color: C.ink },
  profileLocation: { color: C.muted, fontSize: 13 },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: C.ink, marginTop: 20, marginBottom: 10 },
  bioCard: { backgroundColor: "rgba(255,255,255,0.045)", borderRadius: 16, padding: 16, borderWidth: 1, borderColor: "rgba(255,255,255,0.07)" },
  bioText: { color: C.muted, fontSize: 14, lineHeight: 22 },
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  ctaBtn: { borderRadius: 16, paddingVertical: 16, alignItems: "center" },
  ctaBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
