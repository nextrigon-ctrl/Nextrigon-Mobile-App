import { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import * as SecureStore from "expo-secure-store";

// Handles the OAuth deep link: nextrigon://auth?token=xxx
// Server redirects here after Google login via /api/mobile-callback
export default function AuthCallback() {
  const { token, error } = useLocalSearchParams<{ token?: string; error?: string }>();

  useEffect(() => {
    async function handle() {
      if (typeof token === "string" && token) {
        await SecureStore.setItemAsync("better-auth.session_token", token);
        router.replace("/(app)/match");
      } else {
        router.replace("/(auth)/login");
      }
    }
    handle();
  }, [token, error]);

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#070c18" }}>
      <ActivityIndicator size="large" color="#fb923c" />
    </View>
  );
}
