import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useColorScheme } from "nativewind";
import { Link } from "expo-router";
import * as LucideIcons from "lucide-react-native";

export default function SystemListItem({ system }) {
  const { colorScheme } = useColorScheme();
  const IconName = system?.iconName || 'Circle';
  // eslint-disable-next-line import/namespace
  const IconComponent = LucideIcons[IconName] || LucideIcons.Circle;

  return (
    <Link href={`/system/${system.id}`} asChild>
      <TouchableOpacity
        className="flex-row items-center px-4 py-3 active:bg-black/5 dark:active:bg-white/10"
        activeOpacity={0.7}
      >
        {/* Icon Container */}
        <View
          className="w-14 h-14 rounded-full items-center justify-center mr-4 shadow-sm"
          style={{ backgroundColor: system.color + "15" }} // Add some transparency
        >
          <IconComponent color={system.color} size={28} strokeWidth={2} />
        </View>

        {/* Content Container */}
        <View className="flex-1 justify-center">
          <View className="flex-row justify-between items-center mb-1">
            <Text className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {system.name}
            </Text>
            <Text className="text-xs text-slate-500 dark:text-slate-400">
              {system.timestamp}
            </Text>
          </View>

          <View className="flex-row justify-between items-center">
            <Text
              className="text-sm text-slate-500 dark:text-slate-400 flex-1 mr-2"
              numberOfLines={1}
            >
              {system.latestMessage}
            </Text>
            {system.unreadCount > 0 && (
              <View className="bg-blue-500 rounded-full min-w-[20px] h-[20px] items-center justify-center px-1">
                <Text className="text-white text-xs font-bold">
                  {system.unreadCount}
                </Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Link>
  );
}
