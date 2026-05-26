
import { useRouter } from "expo-router";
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
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

export default function ForgotPassword() {
  const router = useRouter();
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
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: "",
    },
  });

  // const onSubmit = (data: { email: string }) => {
  //   console.log(data);
  //   router.push("/otp-verification"); 
  // };

  const onSubmit = (data) => {
  console.log(data);
  router.push("/otp-verification");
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
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1 bg-white relative">
            {/* LOGO SECTION */}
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

            {/* WHITE CARD */}
            <View
              className="bg-[#0f4c5c] rounded-t-[32px] px-6 pt-10 flex-1"
              style={{
                minHeight: isKeyboardVisible
                  ? SCREEN_HEIGHT * 0.55
                  : SCREEN_HEIGHT * 0.6,
                paddingBottom: isKeyboardVisible ? 20 : SCREEN_HEIGHT * 0.28,
              }}
            >
              <Text className="text-white text-xl font-semibold text-center mb-6">
                Forgot Password
              </Text>

              <Text className="text-slate-200 text-center mb-6 text-sm">
                Enter your registered email and we’ll send you a OTP.
              </Text>

              <Controller
                control={control}
                name="email"
                rules={{
                  required: "Email is required",
                  pattern: {
                    value: /^\S+@\S+$/i,
                    message: "Invalid email address",
                  },
                }}
                render={({ field: { value, onChange } }) => (
                  <>
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="Enter Your Email Address"
                      placeholderTextColor="#94a3b8"
                      className="bg-white rounded-full px-5 py-6 mb-2 text-gray-900"
                    />
                    {errors.email && (
                      <Text className="text-red-400 text-sm mb-3 ml-2">
                        {errors.email.message}
                      </Text>
                    )}
                  </>
                )}
              />

              <Pressable
                onPress={handleSubmit(onSubmit)}
                className="bg-[#b89a5b] rounded-full py-5 px-6 flex-row justify-center items-center mt-4"
              >
                <Text className="text-white font-semibold text-lg">
                  Send OTP
                </Text>
              </Pressable>

              <Pressable
                onPress={() => router.back()}
                className="mt-6 self-center"
              >
                <Text className="text-white text-sm">
                  Back to Login
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* SKYLINE IMAGE */}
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
