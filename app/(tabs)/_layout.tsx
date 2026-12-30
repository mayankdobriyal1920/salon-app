/**
 * Tabs layout — bottom tab navigation for Home, Bookings, Profile.
 */

import { Tabs } from "expo-router";
import { useAuth } from "@/store/authStore";
import { Platform, View, Text, StyleSheet } from "react-native";

const tabBarIconStyle = StyleSheet.create({
  focused: { color: "#7652BE", fontSize: 24 },
  unfocused: { color: "#667085", fontSize: 24 },
});

function TabIcon({ focused, name }: { focused: boolean; name: string }) {
  return (
    <View style={Platform.OS === "web" ? { marginBottom: 4 } : {}}>
      <Text style={focused ? tabBarIconStyle.focused : tabBarIconStyle.unfocused}>
        {name}
      </Text>
    </View>
  );
}

export default function TabsLayout() {
  const { status } = useAuth();
  if (status !== "authenticated") return null;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#7652BE",
        tabBarInactiveTintColor: "#667085",
        tabBarShowLabel: true,
      }}
    >
      <Tabs.Screen
        name="(tabs)/index"
        options={{
          title: "Home",
          tabBarIcon: ({ focused }: { focused: boolean }) => (
            <TabIcon focused={focused} name="🏠" />
          ),
        }}
      />
      <Tabs.Screen
        name="(tabs)/bookings"
        options={{
          title: "Bookings",
          tabBarIcon: ({ focused }: { focused: boolean }) => (
            <TabIcon focused={focused} name="📅" />
          ),
        }}
      />
      <Tabs.Screen
        name="(tabs)/profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ focused }: { focused: boolean }) => (
            <TabIcon focused={focused} name="👤" />
          ),
        }}
      />
    </Tabs>
  );
}
