import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

/* ---------- colors ---------- */
export const C = {
  bg: "#070c18",
  bg2: "#0b1322",
  surface: "#111a2e",
  brand: "#ea580c",
  brandBright: "#fb923c",
  ink: "#f6f8fc",
  muted: "#97a4ba",
  dim: "#5d6c86",
  line: "#1d2740",
  success: "#2dd47f",
  danger: "#fb5b6b",
  gold: "#e8b765",
};

/* ---------- glass style helpers ---------- */
export const glass = {
  backgroundColor: "rgba(255,255,255,0.065)",
  borderWidth: 1,
  borderColor: "rgba(255,255,255,0.08)",
} as const;

export const glassSoft = {
  backgroundColor: "rgba(255,255,255,0.045)",
  borderWidth: 1,
  borderColor: "rgba(255,255,255,0.07)",
} as const;

/* ---------- icons ---------- */
type I = { size?: number; color?: string };

export const IconHeart = ({ size = 24, color = C.ink }: I) => (
  <Ionicons name="heart" size={size} color={color} />
);

export const IconClose = ({ size = 24, color = C.danger }: I) => (
  <Ionicons name="close" size={size} color={color} />
);

export const IconStar = ({ size = 24, color = C.gold }: I) => (
  <Ionicons name="star" size={size} color={color} />
);

export const IconCheck = ({ size = 24, color = C.success }: I) => (
  <Ionicons name="checkmark-circle" size={size} color={color} />
);

export const IconBolt = ({ size = 24, color = C.brand }: I) => (
  <Ionicons name="flash" size={size} color={color} />
);

export const IconPin = ({ size = 24, color = C.dim }: I) => (
  <Ionicons name="location" size={size} color={color} />
);

export const IconBell = ({ size = 24, color = C.muted }: I) => (
  <Ionicons name="notifications" size={size} color={color} />
);

export const IconSliders = ({ size = 24, color = C.muted }: I) => (
  <Ionicons name="options" size={size} color={color} />
);

export const IconHome = ({ size = 24, color = C.ink }: I) => (
  <Ionicons name="home" size={size} color={color} />
);

export const IconLayers = ({ size = 24, color = C.ink }: I) => (
  <Ionicons name="layers" size={size} color={color} />
);

export const IconChat = ({ size = 24, color = C.ink }: I) => (
  <Ionicons name="chatbubble" size={size} color={color} />
);

export const IconUser = ({ size = 24, color = C.ink }: I) => (
  <Ionicons name="person" size={size} color={color} />
);

export const IconChevron = ({ size = 20, color = C.dim }: I) => (
  <Ionicons name="chevron-forward" size={size} color={color} />
);

export const IconTrash = ({ size = 18, color = C.danger }: I) => (
  <Ionicons name="trash" size={size} color={color} />
);

/* ---------- atoms ---------- */
export function VerifiedBadge() {
  return (
    <View style={styles.verifiedBadge}>
      <IconCheck size={13} color={C.success} />
      <Text style={styles.verifiedText}>OAB verificada</Text>
    </View>
  );
}

export function Stars({ rating, reviews }: { rating: number; reviews: number }) {
  return (
    <View style={styles.starsRow}>
      <IconStar size={14} color={C.gold} />
      <Text style={styles.starsRating}>{rating.toFixed(1).replace(".", ",")}</Text>
      <Text style={styles.starsReviews}>({reviews})</Text>
    </View>
  );
}

export function Tag({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.tag}>
      <Text style={styles.tagText}>{String(children)}</Text>
    </View>
  );
}

export function Avatar({
  initials,
  grad,
  size = 56,
}: {
  initials: string;
  grad: [string, string];
  size?: number;
}) {
  return (
    <LinearGradient
      colors={grad}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.avatarBase, { width: size, height: size, borderRadius: size * 0.33, }]}
    >
      <Text style={[styles.avatarText, { fontSize: size * 0.34 }]}>{initials}</Text>
    </LinearGradient>
  );
}

export function BrandButton({
  onPress,
  label,
  loading = false,
  disabled = false,
  style,
}: {
  onPress: () => void;
  label: string;
  loading?: boolean;
  disabled?: boolean;
  style?: object;
}) {
  return (
    <TouchableOpacity onPress={onPress} disabled={disabled || loading} activeOpacity={0.85} style={style}>
      <LinearGradient
        colors={["#fb923c", "#ea580c"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.brandBtn, (disabled || loading) && { opacity: 0.4 }]}
      >
        <Text style={styles.brandBtnText}>{loading ? "Aguarde..." : label}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(45,212,127,0.15)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    alignSelf: "flex-start",
  },
  verifiedText: {
    color: C.success,
    fontSize: 11,
    fontWeight: "700",
  },
  starsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  starsRating: {
    color: C.ink,
    fontSize: 13,
    fontWeight: "700",
  },
  starsReviews: {
    color: C.dim,
    fontSize: 13,
  },
  tag: {
    borderRadius: 99,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: "rgba(255,255,255,0.05)",
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  tagText: {
    color: C.muted,
    fontSize: 12,
  },
  avatarBase: {
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#fff",
    fontWeight: "700",
  },
  brandBtn: {
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
  },
  brandBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
});
