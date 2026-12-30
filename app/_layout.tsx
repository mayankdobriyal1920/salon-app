/**
 * Root layout — providers + expo-router root.
 */

import { Stack, Slot } from "expo-router";
import { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "@/store/authStore";

export default function RootLayout() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Splash/font loading can be wired here later.
    setReady(true);
  }, []);

  if (!ready) {
    return null;
  }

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
