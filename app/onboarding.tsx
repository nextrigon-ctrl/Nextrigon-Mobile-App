import React, { useState } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { C, IconUser, IconBolt, IconLayers, IconChat } from "@/components/ui";

const GOALS = [
  { id: "contratar", title: "Contratar especialistas", desc: "Encontre profissionais para seu caso.", Icon: IconUser },
  { id: "oferecer", title: "Oferecer meus serviços", desc: "Divulgue sua atuação e receba demandas.", Icon: IconBolt },
  { id: "colaborar", title: "Criar projeto colaborativo", desc: "Monte um time para casos complexos.", Icon: IconLayers },
  { id: "parcerias", title: "Buscar parcerias", desc: "Conecte-se com correspondentes e parceiros.", Icon: IconChat },
];

export default function OnboardingScreen() {
  const [sel, setSel] = useState<string | null>(null);

  return (
    <View style={styles.root}>
      <LinearGradient colors={["rgba(234,88,12,0.18)", C.bg]} locations={[0, 1]} style={StyleSheet.absoluteFill} />
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Progress dots */}
        <View style={styles.dotsRow}>
          <View style={[styles.dot, { backgroundColor: C.brand, width: 36 }]} />
          <View style={[styles.dot, { backgroundColor: C.line }]} />
          <View style={[styles.dot, { backgroundColor: C.line }]} />
        </View>

        <Text style={styles.title}>Qual é o seu objetivo{"\n"}na Nextrigon?</Text>
        <Text style={styles.subtitle}>Isso ajuda a conectar você com as melhores oportunidades.</Text>

        <View style={styles.goals}>
          {GOALS.map(({ id, title, desc, Icon }) => {
            const active = sel === id;
            return (
              <TouchableOpacity
                key={id}
                onPress={() => setSel(id)}
                activeOpacity={0.8}
                style={[
                  styles.goalCard,
                  active ? styles.goalCardActive : styles.goalCardInactive,
                ]}
              >
                {active ? (
                  <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.goalIcon}>
                    <Icon size={22} color="#fff" />
                  </LinearGradient>
                ) : (
                  <View style={[styles.goalIcon, { backgroundColor: "rgba(255,255,255,0.05)" }]}>
                    <Icon size={22} color={C.muted} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={[styles.goalTitle, { color: active ? C.brand : C.ink }]}>{title}</Text>
                  <Text style={styles.goalDesc}>{desc}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          onPress={() => sel && router.replace("/(app)/match")}
          disabled={!sel}
          activeOpacity={0.85}
          style={{ marginTop: 24 }}
        >
          <LinearGradient
            colors={["#fb923c", "#ea580c"]}
            style={[styles.continueBtn, !sel && { opacity: 0.4 }]}
          >
            <Text style={styles.continueBtnText}>Continuar</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingVertical: 48 },
  dotsRow: { flexDirection: "row", gap: 6, marginBottom: 28 },
  dot: { height: 6, width: 36, borderRadius: 3 },
  title: { fontSize: 26, fontWeight: "700", color: C.ink, lineHeight: 34, marginBottom: 8 },
  subtitle: { fontSize: 14, color: C.muted, marginBottom: 28 },
  goals: { gap: 12 },
  goalCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  goalCardActive: {
    borderColor: "rgba(234,88,12,0.6)",
    backgroundColor: "rgba(234,88,12,0.10)",
  },
  goalCardInactive: {
    borderColor: "transparent",
    backgroundColor: "rgba(255,255,255,0.045)",
  },
  goalIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  goalTitle: { fontSize: 15, fontWeight: "600" },
  goalDesc: { fontSize: 12, color: C.muted, marginTop: 2 },
  continueBtn: { borderRadius: 16, paddingVertical: 16, alignItems: "center" },
  continueBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
