import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path, Circle } from "react-native-svg";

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
  <Svg viewBox="0 0 24 24" width={size} height={size} fill={color}>
    <Path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </Svg>
);

export const IconClose = ({ size = 24, color = C.danger }: I) => (
  <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth={2.4}>
    <Path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
  </Svg>
);

export const IconStar = ({ size = 24, color = C.gold }: I) => (
  <Svg viewBox="0 0 24 24" width={size} height={size} fill={color}>
    <Path d="M12 17.3l-6.16 3.7 1.64-7.03L2 9.24l7.19-.61L12 2l2.81 6.63 7.19.61-5.48 4.73 1.64 7.03z" />
  </Svg>
);

export const IconCheck = ({ size = 24, color = C.success }: I) => (
  <Svg viewBox="0 0 24 24" width={size} height={size} fill={color}>
    <Path d="M12 1.5l2.4 1.74 2.94-.27 1.2 2.7 2.7 1.2-.27 2.94L22.5 12l-1.83 2.46.27 2.94-2.7 1.2-1.2 2.7-2.94-.27L12 22.5l-2.46-1.83-2.94.27-1.2-2.7-2.7-1.2.27-2.94L1.5 12l1.74-2.46-.27-2.94 2.7-1.2 1.2-2.7 2.94.27z" />
    <Path d="M8.6 12.2l2.2 2.2 4.6-4.6" fill="none" stroke="#070c18" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const IconBolt = ({ size = 24, color = C.brand }: I) => (
  <Svg viewBox="0 0 24 24" width={size} height={size} fill={color}>
    <Path d="M13 2L4.5 13.5H11l-1 8.5 8.5-11.5H12z" />
  </Svg>
);

export const IconPin = ({ size = 24, color = C.dim }: I) => (
  <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth={1.8}>
    <Path d="M12 21s7-5.6 7-11a7 7 0 10-14 0c0 5.4 7 11 7 11z" />
    <Circle cx={12} cy={10} r={2.5} />
  </Svg>
);

export const IconBell = ({ size = 24, color = C.muted }: I) => (
  <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth={1.8}>
    <Path d="M6 9a6 6 0 1112 0c0 5 2 6 2 6H4s2-1 2-6z" strokeLinecap="round" />
    <Path d="M10 20a2 2 0 004 0" strokeLinecap="round" />
  </Svg>
);

export const IconSliders = ({ size = 24, color = C.muted }: I) => (
  <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth={1.8}>
    <Path d="M4 7h10M18 7h2M4 17h2M10 17h10" strokeLinecap="round" />
    <Circle cx={16} cy={7} r={2} />
    <Circle cx={8} cy={17} r={2} />
  </Svg>
);

export const IconHome = ({ size = 24, color = C.ink }: I) => (
  <Svg viewBox="0 0 24 24" width={size} height={size} fill={color}>
    <Path d="M12 3.2l8 6.8v10a1 1 0 01-1 1h-4v-6h-6v6H5a1 1 0 01-1-1V10z" />
  </Svg>
);

export const IconLayers = ({ size = 24, color = C.ink }: I) => (
  <Svg viewBox="0 0 24 24" width={size} height={size} fill={color}>
    <Path d="M12 3l9 5-9 5-9-5 9-5z" />
    <Path d="M3 12l9 5 9-5" fill="none" stroke={color} strokeWidth={1.8} />
    <Path d="M3 16l9 5 9-5" fill="none" stroke={color} strokeWidth={1.8} />
  </Svg>
);

export const IconChat = ({ size = 24, color = C.ink }: I) => (
  <Svg viewBox="0 0 24 24" width={size} height={size} fill={color}>
    <Path d="M4 4h16a1 1 0 011 1v11a1 1 0 01-1 1H8l-4 4V5a1 1 0 011-1z" />
  </Svg>
);

export const IconUser = ({ size = 24, color = C.ink }: I) => (
  <Svg viewBox="0 0 24 24" width={size} height={size} fill={color}>
    <Circle cx={12} cy={8} r={4} />
    <Path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5z" />
  </Svg>
);

export const IconChevron = ({ size = 20, color = C.dim }: I) => (
  <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth={2}>
    <Path d="M9 6l6 6-6 6" strokeLinecap="round" />
  </Svg>
);

export const IconTrash = ({ size = 18, color = C.danger }: I) => (
  <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth={1.8}>
    <Path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" strokeLinecap="round" />
  </Svg>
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
