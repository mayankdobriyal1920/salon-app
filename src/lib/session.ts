/**
 * Customer session storage.
 * Native: expo-secure-store (Keychain / Keystore).
 * Web: falls back to in-memory + httpOnly cookie handling is done by the API
 * layer; this module exposes get/set/clear for the access token only.
 */

import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "customer_token";
const REFRESH_KEY = "customer_refresh_token";

export async function getSession(): Promise<{ token: string | null; refreshToken: string | null }> {
  const [token, refreshToken] = await Promise.all([
    SecureStore.getItemAsync(TOKEN_KEY),
    SecureStore.getItemAsync(REFRESH_KEY),
  ]);
  return { token, refreshToken };
}

export async function setSession(token: string, refreshToken: string): Promise<void> {
  await Promise.all([
    SecureStore.setItemAsync(TOKEN_KEY, token),
    SecureStore.setItemAsync(REFRESH_KEY, refreshToken),
  ]);
}

export async function clearSession(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_KEY),
  ]);
}

export async function getToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}
