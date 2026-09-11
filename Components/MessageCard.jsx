import React from "react";
import { View, Text, TouchableOpacity, Animated } from "react-native";
import { Image } from "expo-image";
import * as LucideIcons from "lucide-react-native";

export default function MessageCard({ message }) {
  // Render different card types based on message.type
  switch (message.type) {
    case "approval":
      return <ApprovalCard message={message} />;
    case "camera":
      return <CameraCard message={message} />;
    case "informational":
    default:
      return <InformationalCard message={message} />;
  }
}

// -------------------------------------------------------------
// Informational Card
// -------------------------------------------------------------
function InformationalCard({ message }) {
  const isSuccess = message.status === "success";

  return (
    <View className="bg-white dark:bg-[#1a1a1a] rounded-2xl p-4 mb-4 shadow-sm border border-slate-100 dark:border-white/5 mx-4">
      <View className="flex-row items-center mb-2">
        <View
          className={`w-8 h-8 rounded-full items-center justify-center mr-3 ${
            isSuccess ? "bg-emerald-500/15" : "bg-blue-500/15"
          }`}
        >
          {isSuccess ? (
            <LucideIcons.CheckCircle2 size={18} color="#10b981" />
          ) : (
            <LucideIcons.Info size={18} color="#3b82f6" />
          )}
        </View>
        <Text className="text-base font-semibold text-slate-900 dark:text-slate-100 flex-1">
          {message.title}
        </Text>
        <Text className="text-xs text-slate-400">{message.timestamp}</Text>
      </View>
      <Text className="text-sm text-slate-600 dark:text-slate-300 ml-11">
        {message.body}
      </Text>
    </View>
  );
}

// -------------------------------------------------------------
// Approval Card
// -------------------------------------------------------------
function ApprovalCard({ message }) {
  return (
    <View className="bg-white dark:bg-[#1a1a1a] rounded-2xl p-4 mb-4 shadow-sm border border-slate-100 dark:border-white/5 mx-4">
      <View className="flex-row items-center mb-2">
        <View className="w-8 h-8 rounded-full bg-amber-500/15 items-center justify-center mr-3">
          <LucideIcons.Clock size={18} color="#f59e0b" />
        </View>
        <Text className="text-base font-semibold text-slate-900 dark:text-slate-100 flex-1">
          {message.title}
        </Text>
        <Text className="text-xs text-slate-400">{message.timestamp}</Text>
      </View>
      <Text className="text-sm text-slate-600 dark:text-slate-300 ml-11 mb-4">
        {message.body}
      </Text>

      <View className="flex-row items-center justify-end space-x-3 mt-2 border-t border-slate-100 dark:border-white/5 pt-3">
        <TouchableOpacity
          className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-white/10"
          activeOpacity={0.7}
        >
          <Text className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Reject
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="px-4 py-2 rounded-lg bg-blue-500"
          activeOpacity={0.7}
        >
          <Text className="text-sm font-semibold text-white">Approve</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// -------------------------------------------------------------
// Camera AI Card
// -------------------------------------------------------------
function CameraCard({ message }) {
  return (
    <View className="bg-white dark:bg-[#1a1a1a] rounded-2xl overflow-hidden mb-4 shadow-sm border border-slate-100 dark:border-white/5 mx-4">
      {/* Image Section */}
      {message.imageUrl && (
        <View className="w-full h-48 relative">
          <Image
            source={message.imageUrl}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
            transition={200}
          />
          <View className="absolute top-3 left-3 bg-red-500 px-2 py-1 rounded flex-row items-center shadow-sm">
            <LucideIcons.AlertTriangle size={14} color="white" />
            <Text className="text-white text-xs font-bold ml-1">ALERT</Text>
          </View>
          <View className="absolute bottom-3 right-3 bg-black/60 px-2 py-1 rounded backdrop-blur-md">
            <Text className="text-white text-xs font-medium">
              {message.timestamp}
            </Text>
          </View>
        </View>
      )}

      {/* Content Section */}
      <View className="p-4">
        <Text className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-1">
          {message.title}
        </Text>
        <Text className="text-sm text-slate-600 dark:text-slate-300 mb-3">
          {message.body}
        </Text>

        <View className="flex-row items-center mb-1">
          <LucideIcons.MapPin size={14} color="#64748b" />
          <Text className="text-xs text-slate-500 dark:text-slate-400 ml-1">
            {message.location}
          </Text>
        </View>
        <View className="flex-row items-center mb-4">
          <LucideIcons.Activity size={14} color="#64748b" />
          <Text className="text-xs text-slate-500 dark:text-slate-400 ml-1">
            Confidence: {message.confidence}
          </Text>
        </View>

        <View className="border-t border-slate-100 dark:border-white/5 pt-3">
          <TouchableOpacity
            className="w-full py-2.5 rounded-lg bg-red-50 dark:bg-red-500/10 items-center border border-red-200 dark:border-red-500/20"
            activeOpacity={0.7}
          >
            <Text className="text-sm font-semibold text-red-600 dark:text-red-400">
              Acknowledge Alert
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
