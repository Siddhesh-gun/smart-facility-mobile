import { useRouter } from "expo-router";
import { Eye, EyeOff } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Dimensions,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

export default function ResetPassword() {
  const router = useRouter();
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => setIsKeyboardVisible(true),
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => setIsKeyboardVisible(false),
    );

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  const newPassword = watch("newPassword");

  const onSubmit = () => {
    router.replace("/");
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-white"
    >
      <StatusBar barStyle="dark-content" />

      <SafeAreaView edges={["top"]} className="flex-1">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 bg-white relative">
            {/* LOGO */}
            <View
              className="justify-center items-center px-6"
              style={{
                minHeight: isKeyboardVisible
                  ? SCREEN_HEIGHT * 0.2
                  : SCREEN_HEIGHT * 0.3,
              }}
            >
              <Image
                source={require("../../assets/images/Logo.jpeg")}
                className="w-64 h-64 mb-6"
                resizeMode="contain"
              />
            </View>

            {/* BLUE CARD */}
            <View
              className="bg-[#0f4c5c] rounded-t-[32px] px-6 pt-10 flex-1"
              style={{
                minHeight: isKeyboardVisible
                  ? SCREEN_HEIGHT * 0.55
                  : SCREEN_HEIGHT * 0.6,
                paddingBottom: isKeyboardVisible ? 20 : SCREEN_HEIGHT * 0.28, // reserve space for skyline
              }}
            >
              <Text className="text-white text-xl font-semibold text-center mb-6">
                Reset Password
              </Text>

              {/* NEW PASSWORD */}
              <Controller
                control={control}
                name="newPassword"
                rules={{
                  required: "New password is required",
                  minLength: {
                    value: 6,
                    message: "Password must be at least 6 characters",
                  },
                }}
                render={({ field: { value, onChange } }) => (
                  <>
                    <View className="bg-white rounded-full px-5 py-4 mb-2 flex-row items-center">
                      <TextInput
                        value={value}
                        onChangeText={onChange}
                        placeholder="Enter New Password"
                        placeholderTextColor="#94a3b8"
                        secureTextEntry={!showNewPassword}
                        className="flex-1 text-gray-900"
                      />
                      <TouchableOpacity
                        onPress={() => setShowNewPassword(!showNewPassword)}
                      >
                        {showNewPassword ? (
                          <Eye size={18} color="#0f172a" />
                        ) : (
                          <EyeOff size={18} color="#0f172a" />
                        )}
                      </TouchableOpacity>
                    </View>
                    {errors.newPassword && (
                      <Text className="text-red-400 text-sm mb-3 ml-2">
                        {errors.newPassword.message}
                      </Text>
                    )}
                  </>
                )}
              />

              {/* CONFIRM PASSWORD */}
              <Controller
                control={control}
                name="confirmPassword"
                rules={{
                  required: "Confirm password is required",
                  validate: (value) =>
                    value === newPassword || "Passwords do not match",
                }}
                render={({ field: { value, onChange } }) => (
                  <>
                    <View className="bg-white rounded-full px-5 py-4 mb-4 flex-row items-center">
                      <TextInput
                        value={value}
                        onChangeText={onChange}
                        placeholder="Confirm New Password"
                        placeholderTextColor="#94a3b8"
                        secureTextEntry={!showConfirmPassword}
                        className="flex-1 text-gray-900"
                      />
                      <TouchableOpacity
                        onPress={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                      >
                        {showConfirmPassword ? (
                          <Eye size={18} color="#0f172a" />
                        ) : (
                          <EyeOff size={18} color="#0f172a" />
                        )}
                      </TouchableOpacity>
                    </View>
                    {errors.confirmPassword && (
                      <Text className="text-red-400 text-sm mb-3 ml-2">
                        {errors.confirmPassword.message}
                      </Text>
                    )}
                  </>
                )}
              />

              <Pressable
                onPress={handleSubmit(onSubmit)}
                className="bg-[#b89a5b] rounded-full py-5 px-6 flex-row justify-center items-center"
              >
                <Text className="text-white font-semibold text-lg">
                  Reset Password
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* SKYLINE */}
      {!isKeyboardVisible && (
        <Image
          source={require("../../assets/images/burj.png")}
          style={{
            position: "absolute",
            bottom: 0,
            width: "100%",
            height: SCREEN_HEIGHT * 0.28,
          }}
          resizeMode="cover"
        />
      )}
    </KeyboardAvoidingView>
  );
}
