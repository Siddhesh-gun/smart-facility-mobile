import { Tabs, usePathname, useRouter } from "expo-router";
import {
  BarChart3,
  FileText,
  Home as HomeIcon,
  User,
} from "lucide-react-native";
import React from "react";
import { Dimensions, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function TabLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const navItems = [
    { label: "Home", icon: <HomeIcon size={24} />, route: "/home" },
    { label: "Billing", icon: <FileText size={24} />, route: "/billing" },
    { label: "Usage", icon: <BarChart3 size={24} />, route: "/usage" },
    { label: "Profile", icon: <User size={24} />, route: "/profile" },
  ];

  const isActive = (route) => {
    if (!pathname) return false;
    return pathname === route || pathname.startsWith(route + "/");
  };

  return (
    <View className="flex-1">
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: { display: "none" },
        }}
      >
        <Tabs.Screen name="home" />
        <Tabs.Screen name="billing" />
        <Tabs.Screen name="usage" />
        <Tabs.Screen name="profile" />
      </Tabs>

      {/* Floating Bottom Nav */}
      <View
        className="absolute left-0 right-0 items-center"
        style={{ zIndex: 100, bottom: insets.bottom + 12 }}
      >
        <View
          className="flex-row items-center justify-around bg-[#b89a5b] rounded-2xl px-5 py-2.5 shadow-lg"
          style={{
            width: width * 0.92,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 8,
            elevation: 8,
          }}
        >
          {navItems.map((item, index) => {
            const active = isActive(item.route);

            return (
              <TouchableOpacity
                key={index}
                onPress={() => router.replace(item.route)}
                className="items-center"
                style={{ flex: 1 }}
                activeOpacity={0.7}
              >
                {/* ICON ONLY ACTIVE */}
                {React.cloneElement(item.icon, {
                  color: active ? "#0b4f6c" : "white",
                  size: active ? 22 : 20,
                })}

                <Text
                  className={`text-[10px] mt-1 ${
                    active ? "text-[#0b4f6c] font-bold" : "text-white/80"
                  }`}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
}
