import { createAuthClient } from "better-auth/react";
import * as SecureStore from "expo-secure-store";

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "";
const TOKEN_KEY = "better-auth.session_token";

export const authClient = createAuthClient({
  baseURL: API_URL,
  fetchOptions: {
    credentials: "include",
    auth: {
      type: "Bearer",
      token: async () => (await SecureStore.getItemAsync(TOKEN_KEY)) ?? undefined,
    },
    onSuccess: async (ctx) => {
      const token = ctx.response.headers.get("set-auth-token");
      if (token) await SecureStore.setItemAsync(TOKEN_KEY, token);
    },
  },
  plugins: [],
  storage: {
    getItem: (key: string) => SecureStore.getItemAsync(key),
    setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
    removeItem: (key: string) => SecureStore.deleteItemAsync(key),
  },
});

export const { signIn, signUp, useSession } = authClient;

export async function signOut() {
  await authClient.signOut();
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export async function requestPasswordReset(email: string) {
  const redirectTo = `${API_URL}/reset-password`;
  const res = await fetch(`${API_URL}/api/auth/request-password-reset`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, redirectTo }),
  });
  if (!res.ok) throw new Error(await res.text());
}

export async function apiFetch(path: string, init?: RequestInit) {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  return fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
    credentials: "include",
  });
}
