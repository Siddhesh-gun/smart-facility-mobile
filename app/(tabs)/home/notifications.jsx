
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useRef, useState } from "react";
import {
  Animated,
  Image,
  PanResponder,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

function NotificationItem({
  icon,
  bg,
  color,
  title,
  message,
  amount,
  messageSuffix,
  time,
  isDeepTeal,
}) {
  const translateX = useRef(new Animated.Value(0)).current;
  const [visible, setVisible] = useState(true);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 10,

      onPanResponderMove: (_, gesture) => {
        if (gesture.dx < 0) {
          translateX.setValue(gesture.dx); // right → left
        }
      },

      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx < -120) {
          Animated.timing(translateX, {
            toValue: -500,
            duration: 200,
            useNativeDriver: true,
          }).start(() => setVisible(false));
        } else {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    }),
  ).current;

  if (!visible) return null;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={{ transform: [{ translateX }] }}
      className="mb-4"
    >
      <View
        className={`p-4 rounded-2xl flex-row items-start ${bg} ${
          isDeepTeal ? "border-l-4 border-teal-700" : ""
        }`}
      >
        <Ionicons name={icon} size={22} color={color} />
        <View className="flex-1 ml-3">
          <Text className="font-semibold text-gray-900">{title}</Text>
         
          {amount && (
  <View className="flex-row items-center">
    <Image
      source={{ uri: "https://aiadvocate.s3.ap-south-1.amazonaws.com/DirhamIcon.png" }}
      style={{ width: 16, height: 14, tintColor: "#374151", marginRight: 0 }}
      resizeMode="contain"
    />
    <Text className="text-sm text-gray-700">
      {amount} {messageSuffix}
    </Text>
  </View>
)}
{message && <Text className="text-sm text-gray-700">{message}</Text>}
          <Text className="text-xs text-gray-400 mt-1">{time}</Text>
        </View>
      </View>
    </Animated.View>
  );
}

/* ---------------- Notifications Screen ---------------- */
export default function Notifications() {
  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-row items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
        <View className="flex-row items-center">
          <Ionicons name="notifications-outline" size={22} color="#0D9488" />
          <Text className="text-lg font-semibold ml-2">Notifications</Text>
        </View>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={24} color="#111827" />
        </TouchableOpacity>
      </View>

      <ScrollView className="px-6 pt-6" showsVerticalScrollIndicator={false}>
        <NotificationItem
          icon="warning-outline"
          bg="bg-orange-100"
          color="#F59E0B"
          title="Payment Reminder"
          amount="127.50"
          messageSuffix="is due in 3 days"
          time="2h ago"
          isDeepTeal
        />
        <NotificationItem
          icon="alert-circle-outline"
          bg="bg-red-100"
          color="#EF4444"
          title="Disconnection Notice"
          message="Account will be disconnected if payment not received by Jan 15"
          time="1 day ago"
          isDeepTeal
        />
        <NotificationItem
          icon="information-circle-outline"
          bg="bg-teal-100"
          color="#0F766E"
          title="Meter Reading Scheduled"
          message="Your next meter reading is scheduled for Jan 10"
          time="2 days ago"
          isDeepTeal
        />
        <NotificationItem
          icon="checkmark-circle-outline"
          bg="bg-green-100"
          color="#22C55E"
          title="Payment Received"
          amount="142.30"
          messageSuffix="has been received"
          time="5 days ago"
          isDeepTeal
        />
      </ScrollView>
    </SafeAreaView>
  );
}
