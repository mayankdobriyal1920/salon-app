/**
 * Root layout — providers + expo-router root navigation.
 */

import { Stack, Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "@/store/authStore";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <StatusBar style="auto" />
      <AuthProvider>
        <Slot />
      </AuthProvider>
    </Stack>
  );
}
