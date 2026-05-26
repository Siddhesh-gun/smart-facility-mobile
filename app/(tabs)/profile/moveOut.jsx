import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router } from "expo-router";
import { useState } from "react";
import {
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function MoveOutRequest() {
  const [date, setDate] = useState(null);
  const [showPicker, setShowPicker] = useState(false);
  const [reason, setReason] = useState("");
  const [address, setAddress] = useState("");

  const formattedDate = date
    ? date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      })
    : "";

  const handleDateChange = (event, selectedDate) => {
    if (Platform.OS === "android") {
      setShowPicker(false);
    }
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  return (
    <View className="flex-1 bg-[#0B4F6C]">
      <SafeAreaView className="flex-1 bg-[#0B4F6C]">
        {/* HEADER */}

        <View className="px-6 pt-10 pb-6">
          <View className="flex-row items-center">
            <Ionicons
              name="chevron-back"
              size={22}
              color="white"
              onPress={() => router.back()}
            />
            <Text className="text-xl font-semibold text-white ml-3">
              Move-Out Request
            </Text>
          </View>
        </View>

        {/* WHITE CARD – this scrolls */}
        <View className="flex-1 bg-white rounded-t-[40px] pt-8">
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* IMPORTANT NOTICE */}
            <View className="px-6">
              <View className="bg-[#20697B] rounded-2xl p-5 flex-row mb-6">
                <Ionicons name="warning-outline" size={22} color="#FACC15" />
                <View className="ml-3 flex-1">
                  <Text className="font-semibold text-white mb-1">
                    Important Notice
                  </Text>
                  <Text className="text-white/80 text-sm leading-5">
                    Please submit your move-out request at least 7 days before
                    your intended move-out date.
                  </Text>
                </View>
              </View>
            </View>

            {/* MOVE-OUT DATE */}
            <View className="px-6">
              <Text className="text-gray-700 mb-2 font-medium">
                Move-Out Date
              </Text>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setShowPicker(true)}
                className="flex-row items-center bg-[#F8F5F0] rounded-xl px-4 py-4 border border-blue-300"
              >
                <Ionicons name="calendar-outline" size={20} color="#9CA3AF" />
                <TextInput
                  pointerEvents="none"
                  editable={false}
                  value={formattedDate}
                  placeholder="mm/dd/yyyy"
                  placeholderTextColor="#9CA3AF"
                  className="flex-1 ml-3 text-gray-900"
                />
                <Ionicons name="calendar" size={18} color="#111827" />
              </TouchableOpacity>
            </View>

            {/* DATE PICKER */}
            {showPicker && (
              <DateTimePicker
                value={date || new Date()}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={handleDateChange}
              />
            )}

            {/* REASON */}
            <View className="px-6 mt-6">
              <Text className="text-gray-700 mb-2 font-medium">
                Reason for Moving Out
              </Text>
              <View className="bg-[#F8F5F0] rounded-xl border border-blue-300 p-4">
                <TextInput
                  multiline
                  placeholder="Please provide a reason..."
                  placeholderTextColor="#9CA3AF"
                  className="text-gray-900 min-h-[80px]"
                  value={reason}
                  onChangeText={setReason}
                />
              </View>
            </View>

            {/* FORWARDING ADDRESS */}
            <View className="px-6 mt-6">
              <Text className="text-gray-700 mb-2 font-medium">
                Forwarding Address
              </Text>
              <View className="bg-[#F8F5F0] rounded-xl border border-blue-300 p-4">
                <TextInput
                  multiline
                  placeholder="Enter your new address..."
                  placeholderTextColor="#9CA3AF"
                  className="text-gray-900 min-h-[80px]"
                  value={address}
                  onChangeText={setAddress}
                />
              </View>
            </View>

            {/* SUBMIT BUTTON */}
            <View className="px-6 mt-8 mb-10">
              <TouchableOpacity
                className="bg-[#B8964A] py-4 rounded-full flex-row items-center justify-center"
                // TODO: Add your submit logic here (API call, validation, etc.)
                // onPress={handleSubmit}
              >
                <Text className="text-white font-semibold text-base mr-2">
                  Submit Move-Out Request
                </Text>
                <Ionicons name="arrow-forward" size={18} color="#fff" />
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </View>
  );
}
