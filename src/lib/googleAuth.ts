/**
 * Google Sign-In service for SalonApp.
 *
 * Native: expo-auth-session (Google provider, system browser).
 * Web: expo-web-browser + Google OAuth 2.0 implicit flow.
 *
 * NOTE (TASK-203): The expo-auth-session provider API varies by SDK version.
 * This stub compiles cleanly and returns a clear "not configured" error until
 * the native/web OAuth flow is wired with the correct provider API for the
 * installed expo-sdk version.
 * All native module imports are lazy (inside functions) so the web export
 * does not fail on native-only modules.
 */
import { Platform } from "react-native";

const GOOGLE_CLIENT_ID_WEB =
  (process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_WEB as string | undefined) || "";

export async function signInWithGoogleAsync(): Promise<{
  type: "success" | "cancel" | "error";
  idToken?: string;
  error?: string;
}> {
  if (Platform.OS === "web") {
    if (!GOOGLE_CLIENT_ID_WEB) {
      return {
        type: "error",
        error: "Google web client ID not configured (EXPO_PUBLIC_GOOGLE_CLIENT_ID_WEB).",
      };
    }
    return {
      type: "error",
      error:
        "Web Google OAuth flow not yet implemented — see TASK-203 in docs/TASKS.md.",
    };
  }

  if (!GOOGLE_CLIENT_ID_WEB) {
    return {
      type: "error",
      error: "Google client ID not configured (EXPO_PUBLIC_GOOGLE_CLIENT_ID_WEB).",
    };
  }
  return {
    type: "error",
    error:
      "Native Google auth flow not yet implemented — see TASK-203 in docs/TASKS.md.",
  };
}
