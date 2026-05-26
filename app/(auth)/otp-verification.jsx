// import { useRouter } from "expo-router";
// import { useEffect, useRef, useState } from "react";
// import {
//   Dimensions,
//   Image,
//   Keyboard,
//   KeyboardAvoidingView,
//   Platform,
//   ScrollView,
//   StatusBar,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   View,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";

// const { height: SCREEN_HEIGHT } = Dimensions.get("window");

// export default function OtpVerification() {
//   const router = useRouter();
//   const [otp, setOtp] = useState(["", "", "", "", "", ""]);
//   const [loading, setLoading] = useState(false);
//   // const inputsRef = useRef<TextInput[]>([]);
//   const inputsRef = useRef([]);

//   const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

//   useEffect(() => {
//     const showSub = Keyboard.addListener(
//       Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
//       () => setIsKeyboardVisible(true),
//     );
//     const hideSub = Keyboard.addListener(
//       Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
//       () => setIsKeyboardVisible(false),
//     );

//     return () => {
//       showSub.remove();
//       hideSub.remove();
//     };
//   }, []);

//   const handleOtpChange = (text: string, index: number) => {
//     if (/^\d*$/.test(text)) {
//       const newOtp = [...otp];
//       newOtp[index] = text;
//       setOtp(newOtp);

//       if (text && index < 5) {
//         inputsRef.current[index + 1]?.focus();
//       }
//     }
//   };

//   const handleKeyPress = ({ nativeEvent }: any, index: number) => {
//     if (nativeEvent.key === "Backspace" && otp[index] === "" && index > 0) {
//       inputsRef.current[index - 1]?.focus();
//     }
//   };

//   const verifyOtp = async () => {
//     const enteredOtp = otp.join("");
//     if (enteredOtp.length !== 6) return;

//     setLoading(true);
//     setTimeout(() => {
//       setLoading(false);
//       router.replace("/reset-password");
//     }, 1500);
//   };

//   return (
//     <KeyboardAvoidingView
//       behavior={Platform.OS === "ios" ? "padding" : "height"}
//       className="flex-1 bg-white"
//     >
//       <StatusBar barStyle="dark-content" />

//       <SafeAreaView edges={["top"]} className="flex-1">
//         <ScrollView
//           contentContainerStyle={{ flexGrow: 1 }}
//           keyboardShouldPersistTaps="handled"
//           showsVerticalScrollIndicator={false}
//         >
//           <View className="flex-1 bg-white relative">
//             {/* LOGO */}
//             <View
//               className="justify-center items-center px-6"
//               style={{
//                 minHeight: isKeyboardVisible
//                   ? SCREEN_HEIGHT * 0.2
//                   : SCREEN_HEIGHT * 0.3,
//               }}
//             >
//               <Image
//                 source={require("../../assets/images/Logo.jpeg")}
//                 className="w-64 h-64 mb-6"
//                 resizeMode="contain"
//               />
//             </View>

//             {/* BLUE CARD */}
//             <View
//               className="bg-[#0f4c5c] rounded-t-[32px] px-6 pt-10 flex-1"
//               style={{
//                 minHeight: isKeyboardVisible
//                   ? SCREEN_HEIGHT * 0.55
//                   : SCREEN_HEIGHT * 0.6,
//                 paddingBottom: isKeyboardVisible ? 20 : SCREEN_HEIGHT * 0.28,
//               }}
//             >
//               <Text className="text-white text-xl font-semibold text-center mb-4">
//                 OTP Verification
//               </Text>

//               <Text className="text-center text-white mb-8">
//                 Enter the 6-digit code sent to your email
//               </Text>

//               <View className="flex-row justify-between mb-8">
//                 {otp.map((digit, index) => (
//                   <TextInput
//                     key={index}
//                     // ref={(el) => (inputsRef.current[index] = el!)}
//                     ref={(el) => (inputsRef.current[index] = el)}

//                     value={digit}
//                     onChangeText={(text) => handleOtpChange(text, index)}
//                     onKeyPress={(e) => handleKeyPress(e, index)}
//                     keyboardType="number-pad"
//                     maxLength={1}
//                     className="border border-white rounded-lg px-4 py-3 text-white text-center text-lg w-12"
//                   />
//                 ))}
//               </View>

//               <TouchableOpacity
//                 className="bg-[#b89a5b] py-4 rounded-full"
//                 onPress={verifyOtp}
//                 disabled={loading}
//               >
//                 <Text className="text-white text-lg font-semibold text-center">
//                   {loading ? "Verifying..." : "Verify"}
//                 </Text>
//               </TouchableOpacity>

//               <TouchableOpacity
//                 className="flex-row justify-center mt-8"
//                 onPress={() => router.replace("/")}
//               >
//                 <Text className="text-white">Remembered your password?</Text>
//                 <Text className="text-white font-medium ml-2">Sign In</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </ScrollView>
//       </SafeAreaView>

//       {/* Bottom image hidden when keyboard opens */}
//       {!isKeyboardVisible && (
//         <Image
//           source={require("../../assets/images/burj.png")}
//           style={{
//             position: "absolute",
//             bottom: 0,
//             width: "100%",
//             height: SCREEN_HEIGHT * 0.28,
//           }}
//           resizeMode="cover"
//         />
//       )}
//     </KeyboardAvoidingView>
//   );
// }



import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

export default function OtpVerification() {
  const router = useRouter();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const inputsRef = useRef([]);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => setIsKeyboardVisible(true)
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => setIsKeyboardVisible(false)
    );

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const handleOtpChange = (text, index) => {
    if (/^\d*$/.test(text)) {
      const newOtp = [...otp];
      newOtp[index] = text;
      setOtp(newOtp);

      if (text && index < 5) {
        inputsRef.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyPress = (e, index) => {
    if (
      e.nativeEvent.key === "Backspace" &&
      otp[index] === "" &&
      index > 0
    ) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const verifyOtp = async () => {
    const enteredOtp = otp.join("");
    if (enteredOtp.length !== 6) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.replace("/reset-password");
    }, 1500);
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
                paddingBottom: isKeyboardVisible ? 20 : SCREEN_HEIGHT * 0.28,
              }}
            >
              <Text className="text-white text-xl font-semibold text-center mb-4">
                OTP Verification
              </Text>

              <Text className="text-center text-white mb-8">
                Enter the 6-digit code sent to your email
              </Text>

              <View className="flex-row justify-between mb-8">
                {otp.map((digit, index) => (
                  <TextInput
                    key={index}
                    ref={(el) => (inputsRef.current[index] = el)}
                    value={digit}
                    onChangeText={(text) => handleOtpChange(text, index)}
                    onKeyPress={(e) => handleKeyPress(e, index)}
                    keyboardType="number-pad"
                    maxLength={1}
                    className="border border-white rounded-lg px-4 py-3 text-white text-center text-lg w-12"
                  />
                ))}
              </View>

              <TouchableOpacity
                className="bg-[#b89a5b] py-4 rounded-full"
                onPress={verifyOtp}
                disabled={loading}
              >
                <Text className="text-white text-lg font-semibold text-center">
                  {loading ? "Verifying..." : "Verify"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="flex-row justify-center mt-8"
                onPress={() => router.replace("/")}
              >
                <Text className="text-white">Remembered your password?</Text>
                <Text className="text-white font-medium ml-2">Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Bottom Image */}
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
