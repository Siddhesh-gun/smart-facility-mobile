import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Profile() {
  return (
    <View className="flex-1 bg-[#0b4f6c]">
      <SafeAreaView className="flex-1 bg-[#0b4f6c]">
        <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
          {/* Blue Section - Profile Info */}
          <View className="px-6 pt-6 pb-8">
            <View className="bg-white/10 rounded-2xl p-5">
              <View className="flex-row items-center">
                <View className="bg-white w-14 h-14 rounded-full items-center justify-center">
                  <Text className="text-[#0b4f6c] text-lg font-bold">JD</Text>
                </View>

                <View className="ml-4">
                  <Text className="text-lg font-semibold text-white">
                    John Doe
                  </Text>
                  <Text className="text-white/80 text-sm">
                    Account #: 123456789
                  </Text>
                </View>
              </View>

              <View className="h-[1px] bg-white/20 my-4" />

              <View className="flex-row justify-between">
                <View className="flex-row items-center">
                  <Ionicons name="call-outline" size={16} color="#ffffff" />
                  <Text className="text-white/80 text-sm ml-2">
                    +1 234 567 890
                  </Text>
                </View>

                <View className="flex-row items-center">
                  <Ionicons name="mail-outline" size={16} color="#ffffff" />
                  <Text className="text-white/80 text-sm ml-2">
                    john@email.com
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* White Content Area */}
          <View className="flex-1 bg-white rounded-t-[40px] pt-10 pb-20">
            <View className="px-6">
              <Section title="Account">
                <MenuItem
                  icon="person-outline"
                  label="Personal Details"
                  onPress={() => router.push("/profile/personalDetails")}
                />
                <Divider />
                <MenuItem
                  icon="settings-outline"
                  label="Change Password"
                  onPress={() => router.push("/profile/changePassword")}
                />
              </Section>

              <Section title="Move In / Out / Reconnection">
                <MenuItem
                  icon="swap-horizontal-outline"
                  label="Move-In Status"
                  bg="bg-[#0b4f6c]"
                  color="white"
                  onPress={() => router.push("/profile/moveIn")}
                />
                <Divider />
                <MenuItem
                  icon="swap-horizontal-outline"
                  label="Move-Out Request"
                  bg="bg-[#0b4f6c]"
                  color="white"
                  onPress={() => router.push("/profile/moveOut")}
                />
                <Divider />
                <MenuItem
                  icon="wifi-outline"
                  label="Reconnection Request"
                  bg="bg-[#0b4f6c]"
                  color="white"
                  onPress={() => router.push("/profile/reconnection")}
                />
              </Section>

              <Section title="Support & Help">
                <MenuItem
                  icon="help-circle-outline"
                  label="FAQ"
                  onPress={() => router.push("/profile/faq")}
                />
                <Divider />
                <MenuItem
                  icon="document-text-outline"
                  label="Help & Support"
                  onPress={() => router.push("/profile/help&support")}
                />
              </Section>

              {/* Log Out Button */}
              <View className="mt-8 mb-4">
                <TouchableOpacity
                  className="bg-red-50 py-4 rounded-xl flex-row items-center justify-center border border-red-100"
                  onPress={() => router.replace("/")}
                >
                  <Ionicons name="log-out-outline" size={20} color="#ef4444" />
                  <Text className="text-red-500 font-semibold ml-2">
                    Log Out
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function Section({ title, children }) {
  return (
    <View className="mt-8">
      <Text className="text-gray-500 mb-3">{title}</Text>
      <View className="bg-white rounded-xl overflow-hidden border border-gray-200">
        {children}
      </View>
    </View>
  );
}

function MenuItem({
  icon,
  label,
  onPress,
  bg = "bg-[#0b4f6c]",
  color = "white",
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      className="flex-row items-center justify-between p-5"
      onPress={onPress}
    >
      <View className="flex-row items-center">
        <View
          className={`${bg} w-9 h-9 rounded-full items-center justify-center`}
        >
          <Ionicons name={icon} size={18} color={color} />
        </View>
        <Text className="ml-4 text-gray-900 text-base">{label}</Text>
      </View>

      <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
    </TouchableOpacity>
  );
}

function Divider() {
  return <View className="h-[1px] bg-gray-200 ml-16" />;
}