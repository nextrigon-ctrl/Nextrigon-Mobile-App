import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, PanResponder, Animated, Dimensions, Modal,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { apiFetch, useSession } from "@/lib/auth-client";
import { C, Avatar, Tag, IconClose, IconPin, IconBolt, IconStar } from "@/components/ui";

const { width: SCREEN_W } = Dimensions.get("window");

const GRADS: [string, string][] = [
  ["#fb923c", "#ea580c"], ["#3256a8", "#1e3a8a"],
  ["#7c3aed", "#4c1d95"], ["#0891b2", "#0e7490"],
  ["#16a34a", "#15803d"], ["#dc2626", "#991b1b"],
];

type Profile = {
  id: string;
  name: string;
  image: string | null;
  bio: string | null;
  areas: string[];
  tags: string[];
  city: string | null;
  uf: string | null;
};

type Card = Profile & { initials: string; grad: [string, string]; area: string; compat: number };

function toCard(p: Profile): Card {
  const words = p.name.trim().split(" ");
  const initials = ((words[0]?.[0] ?? "") + (words[words.length - 1]?.[0] ?? "")).toUpperCase();
  const grad = GRADS[p.id.charCodeAt(0) % GRADS.length];
  return { ...p, initials, grad, area: p.areas[0] ?? "Direito", compat: 70 + (p.id.charCodeAt(1) % 28) };
}

type Stats = {
  likesRecebidos: number;
  likesSemana: number;
  swipesRestantes: number | null;
  plano: string;
};

export default function MatchScreen() {
  const { data: session } = useSession();
  const [deck, setDeck] = useState<Card[]>([]);
  const [index, setIndex] = useState(0);
  const [matched, setMatched] = useState<Card | null>(null);
  const [matchedConvId, setMatchedConvId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats | null>(null);
  const [showPI, setShowPI] = useState(false);
  const [pendingLike, setPendingLike] = useState<Card | null>(null);
  const [mensagemPI, setMensagemPI] = useState("");
  const pan = useRef(new Animated.ValueXY()).current;

  useEffect(() => {
    apiFetch("/api/match")
      .then(r => r.ok ? r.json() : [])
      .then((profiles: Profile[]) => setDeck(profiles.map(toCard)))
      .catch(() => {})
      .finally(() => setLoading(false));
    apiFetch("/api/monetizacao/stats")
      .then(r => r.ok ? r.json() : null)
      .then(setStats)
      .catch(() => {});
  }, []);

  const current = deck[index];
  const remaining = deck.slice(index);
  const plano = stats?.plano ?? "free";
  const swipesRestantes = stats?.swipesRestantes ?? null;
  const limiteAtingido = plano === "free" && swipesRestantes != null && swipesRestantes <= 0;

  const swipe = useCallback(async (card: Card, direction: "like" | "pass") => {
    try {
      const res = await apiFetch("/api/match/swipe", {
        method: "POST",
        body: JSON.stringify({ toUserId: card.id, direction }),
      });
      if (res.ok && direction === "like") {
        const data = await res.json();
        if (data.matched) {
          setMatched(card);
          setMatchedConvId(data.conversationId ?? null);
        }
      }
    } catch {}
    setStats(s => s ? { ...s, swipesRestantes: s.swipesRestantes !== null ? Math.max(0, s.swipesRestantes - 1) : null } : s);
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 5,
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
      onPanResponderRelease: (_, g) => {
        if (g.dx > 100) {
          Animated.timing(pan, { toValue: { x: SCREEN_W, y: g.dy }, duration: 200, useNativeDriver: false }).start(() => {
            pan.setValue({ x: 0, y: 0 });
            // eslint-disable-next-line react-hooks/exhaustive-deps
            setIndex(v => {
              const card = deck[v];
              if (card) swipe(card, "like");
              return v + 1;
            });
          });
        } else if (g.dx < -100) {
          Animated.timing(pan, { toValue: { x: -SCREEN_W, y: g.dy }, duration: 200, useNativeDriver: false }).start(() => {
            pan.setValue({ x: 0, y: 0 });
            setIndex(v => {
              const card = deck[v];
              if (card) swipe(card, "pass");
              return v + 1;
            });
          });
        } else {
          Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
        }
      },
    })
  ).current;

  function pass() {
    if (current) swipe(current, "pass");
    setIndex(v => v + 1);
  }

  function like() {
    if (!current) return;
    if (plano === "elite") {
      setPendingLike(current);
      setShowPI(true);
    } else {
      confirmarLike(current);
    }
  }

  function confirmarLike(card: Card) {
    swipe(card, "like");
    setIndex(v => v + 1);
    setShowPI(false);
    setPendingLike(null);
    setMensagemPI("");
  }

  const rotate = pan.x.interpolate({ inputRange: [-200, 200], outputRange: ["-8deg", "8deg"] });

  return (
    <View style={styles.root}>
      {/* FOMO Banner */}
      {((stats?.likesRecebidos ?? 0) > 0 || (stats?.likesSemana ?? 0) > 0) && (
        <TouchableOpacity onPress={() => router.push("/(app)/oportunidades")} activeOpacity={0.85} style={styles.fomoBanner}>
          <View style={styles.fomoIcon}><Text style={{ fontSize: 18 }}>🔥</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.fomoText} numberOfLines={1}>
              {(stats?.likesSemana ?? 0) > 0
                ? `${stats!.likesSemana} profissional${stats!.likesSemana > 1 ? "is" : ""} quer trabalhar com você`
                : `${stats!.likesRecebidos} oportunidade${stats!.likesRecebidos > 1 ? "s" : ""} recebida${stats!.likesRecebidos > 1 ? "s" : ""}`}
            </Text>
            <Text style={styles.fomoSub} numberOfLines={1}>
              {plano === "free" ? "Assine o Pro para ver quem são →" : "Ver oportunidades →"}
            </Text>
          </View>
        </TouchableOpacity>
      )}

      {/* sub-header */}
      <View style={styles.subHeader}>
        <View>
          <Text style={styles.pageTitle}>Match</Text>
          <Text style={styles.pageSubtitle}>Parceiros compatíveis com você</Text>
        </View>
        {plano === "free" && swipesRestantes != null ? (
          <View style={[styles.countBadge, swipesRestantes <= 2 && styles.countBadgeLow]}>
            <Text style={[styles.countText, swipesRestantes <= 2 && styles.countTextLow]}>
              {swipesRestantes} de 5 restantes
            </Text>
          </View>
        ) : (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{remaining.length} perfis</Text>
          </View>
        )}
      </View>

      {plano === "elite" && (
        <View style={styles.eliteBanner}>
          <Text style={styles.eliteBannerText}>✨ Primeira Impressão ativada — sua mensagem será enviada com o interesse</Text>
        </View>
      )}

      {/* deck */}
      <View style={styles.deckArea}>
        {loading ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptySubtitle}>Carregando perfis...</Text>
          </View>
        ) : limiteAtingido ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Text style={{ fontSize: 28 }}>🔒</Text>
            </View>
            <Text style={styles.emptyTitle}>Limite mensal atingido</Text>
            <Text style={styles.emptySubtitle}>
              Você usou seus 5 matches gratuitos do mês. Assine o Plano Pro para conexões ilimitadas.
            </Text>
            <TouchableOpacity onPress={() => router.push("/(app)/perfil/carteira")} activeOpacity={0.85} style={{ width: "100%", marginTop: 8 }}>
              <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.paywallBtn}>
                <Text style={styles.paywallBtnText}>Ver Plano Pro · R$ 49/mês</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        ) : !current ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Text style={{ fontSize: 28 }}>🤝</Text>
            </View>
            <Text style={styles.emptyTitle}>Você viu todos por agora</Text>
            <Text style={styles.emptySubtitle}>
              Ajuste os filtros ou volte mais tarde — novos parceiros entram toda semana.
            </Text>
            <TouchableOpacity onPress={() => setIndex(0)} style={styles.restartBtn}>
              <Text style={styles.restartBtnText}>Recomeçar</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={{ flex: 1, position: "relative" }}>
            {/* peeking cards behind */}
            {deck.slice(index + 1, index + 3).map((l, idx) => (
              <View
                key={l.id}
                style={[styles.card, styles.glassCard, {
                  position: "absolute", top: (idx + 1) * 14, left: 0, right: 0,
                  opacity: 0.5 - idx * 0.2,
                  transform: [{ scale: 1 - (idx + 1) * 0.04 }],
                  zIndex: 0,
                }]}
              />
            ))}

            {/* top card */}
            <Animated.View
              style={[styles.card, styles.glassCard, {
                transform: [{ translateX: pan.x }, { translateY: pan.y }, { rotate }],
                zIndex: 10,
              }]}
              {...panResponder.panHandlers}
            >
              {/* media */}
              <LinearGradient
                colors={[current.grad[0], current.grad[1]]}
                style={styles.cardMedia}
              >
                <LinearGradient colors={["transparent", "rgba(0,0,0,0.45)"]} style={StyleSheet.absoluteFill} />
                <View style={styles.compatBadge}>
                  <IconStar size={12} color={C.gold} />
                  <Text style={styles.compatText}>{current.compat}% compatível</Text>
                </View>
                <View style={styles.avatarOverlap}>
                  <Avatar initials={current.initials} grad={current.grad} size={72} />
                </View>
              </LinearGradient>

              {/* body */}
              <ScrollView style={styles.cardBody} showsVerticalScrollIndicator={false}>
                <View style={styles.cardTitleRow}>
                  <Text style={styles.cardName}>{current.name}</Text>
                  <TouchableOpacity
                    onPress={() => router.push({ pathname: "/(app)/perfil/[userId]", params: { userId: current.id } })}
                    style={styles.viewProfileBtn}
                  >
                    <Text style={styles.viewProfileText}>Ver perfil</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.cardArea}>{current.area}</Text>

                {(current.city || current.uf) && (
                  <View style={styles.cardMeta}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                      <IconPin size={14} color={C.dim} />
                      <Text style={styles.cardMetaText}>{[current.city, current.uf].filter(Boolean).join(" · ")}</Text>
                    </View>
                  </View>
                )}

                <View style={styles.tagsRow}>
                  {current.tags.map(t => <Tag key={t}>{t}</Tag>)}
                </View>

                {current.bio ? (
                  <View style={styles.reasonBox}>
                    <IconBolt size={14} color={C.brand} />
                    <Text style={styles.reasonText} numberOfLines={3}>{current.bio}</Text>
                  </View>
                ) : null}
              </ScrollView>
            </Animated.View>
          </View>
        )}
      </View>

      {/* actions */}
      {current && !loading && !limiteAtingido && (
        <View style={styles.actions}>
          <TouchableOpacity onPress={pass} style={styles.actionBtnSecondary} activeOpacity={0.8}>
            <IconClose size={24} color={C.danger} />
          </TouchableOpacity>
          <TouchableOpacity onPress={like} activeOpacity={0.85}>
            <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.actionBtnMain}>
              <Text style={{ fontSize: 32 }}>🤝</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity onPress={pass} style={styles.actionBtnSecondary} activeOpacity={0.8}>
            <IconStar size={24} color={C.gold} />
          </TouchableOpacity>
        </View>
      )}

      {/* Primeira Impressão modal (Elite) */}
      <Modal visible={showPI} animationType="slide" transparent onRequestClose={() => setShowPI(false)}>
        <View style={styles.piBackdrop}>
          {pendingLike && (
            <View style={styles.piCard}>
              <View style={styles.piHeader}>
                <Avatar initials={pendingLike.initials} grad={pendingLike.grad} size={48} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.piName}>{pendingLike.name}</Text>
                  <Text style={styles.piArea}>{pendingLike.area}</Text>
                </View>
                <View style={styles.piEliteBadge}>
                  <Text style={styles.piEliteBadgeText}>✨ Elite</Text>
                </View>
              </View>

              <Text style={styles.piTitle}>Primeira Impressão</Text>
              <Text style={styles.piDesc}>
                Envie uma mensagem junto com seu interesse. Isso aumenta muito as chances de resposta.
              </Text>

              <TextInput
                value={mensagemPI}
                onChangeText={setMensagemPI}
                maxLength={200}
                multiline
                numberOfLines={3}
                placeholder="Ex: Tenho 10 anos de experiência em direito tributário e busco parceiros para casos empresariais..."
                placeholderTextColor={C.dim}
                style={styles.piInput}
              />
              <Text style={styles.piCounter}>{mensagemPI.length}/200</Text>

              <View style={styles.piActions}>
                <TouchableOpacity onPress={() => confirmarLike(pendingLike)} style={styles.piSkipBtn} activeOpacity={0.8}>
                  <Text style={styles.piSkipBtnText}>Pular</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => confirmarLike(pendingLike)} activeOpacity={0.85} style={{ flex: 1 }}>
                  <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.piSendBtn}>
                    <Text style={styles.piSendBtnText}>Enviar + Interesse</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </Modal>

      {/* match overlay */}
      {matched && (
        <View style={styles.matchOverlay}>
          <View style={styles.matchBox}>
            <Text style={styles.matchTitle}>É um match!</Text>
            <Text style={styles.matchSubtitle}>
              Você e {matched.name.split(" ").slice(0, 2).join(" ")} demonstraram interesse.
            </Text>
            <View style={styles.matchAvatars}>
              <Avatar initials={session?.user?.name?.charAt(0)?.toUpperCase() ?? "EU"} grad={["#fb923c", "#ea580c"]} size={72} />
              <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.matchHandshake}>
                <Text style={{ fontSize: 24 }}>🤝</Text>
              </LinearGradient>
              <Avatar initials={matched.initials} grad={matched.grad} size={72} />
            </View>
            <TouchableOpacity
              onPress={() => {
                setMatched(null);
                if (matchedConvId) {
                  router.push({ pathname: "/(app)/chat/[id]", params: { id: matchedConvId, name: matched.name, initials: matched.initials, grad: JSON.stringify(matched.grad) } });
                } else {
                  router.push("/(app)/chat/");
                }
              }}
              activeOpacity={0.85}
            >
              <LinearGradient colors={["#fb923c", "#ea580c"]} style={styles.matchChatBtn}>
                <Text style={styles.matchChatBtnText}>Conversar agora</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setMatched(null)} style={{ marginTop: 12, alignItems: "center" }}>
              <Text style={{ color: C.dim, fontSize: 13 }}>Continuar vendo perfis</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  subHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  pageTitle: { fontSize: 22, fontWeight: "700", color: C.ink },
  pageSubtitle: { fontSize: 13, color: C.muted, marginTop: 2 },
  countBadge: { backgroundColor: "rgba(255,255,255,0.045)", borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: "rgba(255,255,255,0.07)" },
  countText: { fontSize: 12, color: C.muted, fontWeight: "500" },
  deckArea: { flex: 1, paddingHorizontal: 16 },
  card: { borderRadius: 24, overflow: "hidden" },
  glassCard: { backgroundColor: "rgba(255,255,255,0.065)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", minHeight: 400 },
  cardMedia: { height: 160, justifyContent: "flex-end" },
  compatBadge: { position: "absolute", top: 16, left: 16, flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "rgba(0,0,0,0.35)", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99 },
  compatText: { fontSize: 11, fontWeight: "700", color: C.gold },
  avatarOverlap: { position: "absolute", bottom: -28, left: 20 },
  cardBody: { paddingHorizontal: 20, paddingTop: 36, paddingBottom: 20 },
  cardTitleRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 8 },
  cardName: { fontSize: 20, fontWeight: "700", color: C.ink, flex: 1 },
  viewProfileBtn: { backgroundColor: "rgba(255,255,255,0.045)", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: "rgba(255,255,255,0.07)" },
  viewProfileText: { fontSize: 11, fontWeight: "600", color: C.muted },
  cardArea: { color: C.brand, fontWeight: "600", fontSize: 14, marginTop: 2 },
  cardMeta: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 8 },
  cardMetaText: { color: C.muted, fontSize: 13 },
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  reasonBox: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "rgba(255,255,255,0.045)", borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, marginTop: 16 },
  reasonText: { color: C.muted, fontSize: 13, flex: 1 },
  actions: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 24, paddingVertical: 16, paddingBottom: 8 },
  actionBtnSecondary: { width: 56, height: 56, borderRadius: 28, backgroundColor: "rgba(255,255,255,0.065)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", alignItems: "center", justifyContent: "center" },
  actionBtnMain: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center" },
  emptyCard: { backgroundColor: "rgba(255,255,255,0.065)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", borderRadius: 24, alignItems: "center", padding: 40, gap: 12, marginTop: 24 },
  emptyIcon: { width: 56, height: 56, borderRadius: 16, backgroundColor: "rgba(234,88,12,0.15)", alignItems: "center", justifyContent: "center" },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: C.ink },
  emptySubtitle: { fontSize: 13, color: C.muted, textAlign: "center", lineHeight: 20 },
  restartBtn: { marginTop: 8, borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 10 },
  restartBtnText: { color: C.muted, fontSize: 13, fontWeight: "600" },
  matchOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.7)", alignItems: "center", justifyContent: "center", padding: 32, zIndex: 50 },
  matchBox: { width: "100%", maxWidth: 360, alignItems: "center" },
  matchTitle: { fontSize: 32, fontWeight: "900", color: C.brandBright, letterSpacing: -0.5 },
  matchSubtitle: { fontSize: 14, color: C.muted, textAlign: "center", marginTop: 8 },
  matchAvatars: { flexDirection: "row", alignItems: "center", gap: 16, marginTop: 24 },
  matchHandshake: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  matchChatBtn: { marginTop: 28, width: "100%", borderRadius: 16, paddingVertical: 16, alignItems: "center" },
  matchChatBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  countBadgeLow: { backgroundColor: "rgba(251,91,107,0.15)", borderColor: "transparent" },
  countTextLow: { color: C.danger },
  fomoBanner: { flexDirection: "row", alignItems: "center", gap: 12, marginHorizontal: 20, marginTop: 8, marginBottom: 4, backgroundColor: "rgba(234,88,12,0.1)", borderWidth: 1, borderColor: "rgba(234,88,12,0.3)", borderRadius: 18, paddingHorizontal: 14, paddingVertical: 12 },
  fomoIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: "rgba(234,88,12,0.2)", alignItems: "center", justifyContent: "center" },
  fomoText: { fontSize: 13, fontWeight: "700", color: C.ink },
  fomoSub: { fontSize: 11, color: C.muted, marginTop: 1 },
  eliteBanner: { marginHorizontal: 20, marginBottom: 12, backgroundColor: "rgba(168,85,247,0.1)", borderWidth: 1, borderColor: "rgba(168,85,247,0.2)", borderRadius: 16, paddingHorizontal: 12, paddingVertical: 10 },
  eliteBannerText: { color: "#c4b5fd", fontSize: 12, fontWeight: "500" },
  paywallBtn: { borderRadius: 16, paddingVertical: 16, alignItems: "center", width: "100%" },
  paywallBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  piBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "flex-end" },
  piCard: { backgroundColor: C.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, borderColor: C.line, padding: 24 },
  piHeader: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 },
  piName: { fontSize: 14, fontWeight: "700", color: C.ink },
  piArea: { fontSize: 12, color: C.brand },
  piEliteBadge: { backgroundColor: "rgba(168,85,247,0.15)", borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  piEliteBadgeText: { color: "#c4b5fd", fontSize: 11, fontWeight: "700" },
  piTitle: { fontSize: 18, fontWeight: "700", color: C.ink, marginBottom: 4 },
  piDesc: { fontSize: 12, color: C.muted, marginBottom: 12 },
  piInput: { borderWidth: 1, borderColor: C.line, borderRadius: 16, backgroundColor: "rgba(255,255,255,0.05)", padding: 14, color: C.ink, fontSize: 14, minHeight: 72, textAlignVertical: "top" },
  piCounter: { textAlign: "right", color: C.dim, fontSize: 11, marginTop: 4, marginBottom: 16 },
  piActions: { flexDirection: "row", gap: 8 },
  piSkipBtn: { flex: 1, borderRadius: 16, borderWidth: 1, borderColor: C.line, alignItems: "center", justifyContent: "center" },
  piSkipBtnText: { color: C.muted, fontWeight: "600", fontSize: 14 },
  piSendBtn: { borderRadius: 16, paddingVertical: 14, alignItems: "center" },
  piSendBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
});
