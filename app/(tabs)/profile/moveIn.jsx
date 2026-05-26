import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Image, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function MoveInStatus() {
  return (
    <SafeAreaView className="flex-1 bg-[#0f5c6e]">
      <View className="px-6 pt-10 pb-6">
        <View className="flex-row items-center">
          <Ionicons
            name="chevron-back"
            size={22}
            color="white"
            onPress={() => router.back()}
          />
          <Text className="text-xl font-semibold text-white ml-3">
            Move-In Status
          </Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="bg-gray-50 rounded-t-3xl mt-4 pt-2">
          {/* Move-In Complete Status */}
          <View className="px-6 mt-6">
            <View className="bg-[#f8f5f0] border border-blue-200 rounded-2xl p-4 flex-row items-center">
              <View className="w-12 h-12 bg-blue-200 rounded-full items-center justify-center mr-4">
                <Ionicons name="checkmark" size={24} color="#0b4f6c" />
              </View>
              <View>
                <Text className="text-blue-900 font-semibold text-base">
                  Move-In Complete
                </Text>
                <Text className="text-blue-700 text-sm">
                  Your service is active
                </Text>
              </View>
            </View>
          </View>

          {/* Move-In Timeline */}
          <View className="px-6 mt-8">
            <View className="bg-[#f8f5f0] rounded-2xl p-5 shadow-sm">
              <Text className="text-base font-semibold text-gray-900 mb-4">
                Move-In Timeline
              </Text>

              <TimelineItem title="Move-In Request" date="Sep 25, 2023" />
              <TimelineItem title="Deposit Payment" date="Sep 27, 2023" />
              <TimelineItem title="Meter Reading" date="Oct 1, 2023" />
            </View>
          </View>

          {/* Top Cards */}
          <View className="flex-row px-6 mt-6 gap-4">
            {/* Initial Reading */}
            <View className="flex-1 bg-[#f8f5f0] rounded-2xl p-4 shadow-sm border border-blue-200">
              <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center mb-3">
                <Ionicons name="flash-outline" size={20} color="#0b4f6c" />
              </View>
              <Text className="text-gray-500 text-sm">Initial Reading</Text>
              <Text className="text-xl font-bold text-gray-900 mt-1">
                44,375
              </Text>
            </View>

            {/* Security Deposit */}
            <View className="flex-1 bg-[#f8f5f0] rounded-2xl p-4 shadow-sm border border-blue-200">
              <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center mb-3">
                <Image
                  source={{
                    uri: "https://aiadvocate.s3.ap-south-1.amazonaws.com/DirhamIcon.png",
                  }}
                  style={{ width: 18, height: 18, tintColor: "#0b4f6c" }}
                  resizeMode="contain"
                />
              </View>
              <Text className="text-gray-500 text-sm">Security Deposit</Text>
              {/* Dirham Amount */}
              <View className="flex-row items-center mt-1">
                <Image
                  source={{
                    uri: "https://aiadvocate.s3.ap-south-1.amazonaws.com/DirhamIcon.png",
                  }}
                  style={{
                    width: 14,
                    height: 16,
                    tintColor: "#111827",
                    marginRight: 2,
                    transform: [{ scale: 1.5 }],
                  }}
                  resizeMode="contain"
                />
                <Text className="text-xl font-bold text-gray-900">200.00</Text>
              </View>

              <Text className="text-[#0b4f6c] text-xs mt-1 font-medium">
                Paid
              </Text>
            </View>
          </View>

          {/* Service Details */}
          <View className="px-6 mt-8 mb-20">
            <View className="bg-[#f8f5f0] rounded-2xl p-5 shadow-sm border border-blue-200">
              <Text className="text-base font-semibold text-gray-900 mb-4">
                Service Details
              </Text>

              <DetailRow label="Move-In Date" value="October 1, 2023" />
              <Divider />
              <DetailRow label="Connection Date" value="October 1, 2023" />
              <Divider />
              <DetailRow
                label="Service Status"
                value="Active"
                valueColor="text-[#0b4f6c]"
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function TimelineItem({ title, date }) {
  return (
    <View className="flex-row mb-5">
      <View className="items-center mr-4">
        <View className="w-7 h-7 bg-[#0b4f6c] rounded-full items-center justify-center">
          <Ionicons name="checkmark" size={16} color="white" />
        </View>
        <View className="w-[2px] flex-1 bg-[#0b4f6c] mt-1" />
      </View>

      <View>
        <Text className="font-medium text-gray-900">{title}</Text>
        <Text className="text-gray-500 text-sm mt-1">{date}</Text>
      </View>
    </View>
  );
}

function DetailRow({ label, value, valueColor = "text-gray-900" }) {
  return (
    <View className="flex-row justify-between py-3">
      <Text className="text-gray-500">{label}</Text>
      <Text className={`font-medium ${valueColor}`}>{value}</Text>
    </View>
  );
}

function Divider() {
  return <View className="h-[1px] bg-gray-200" />;
}
