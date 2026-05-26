// import { Ionicons } from "@expo/vector-icons";
// import { useRouter } from "expo-router";
// import { useState } from "react";
// import { Alert, Text, TextInput, TouchableOpacity, View } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";

// export default function ChangePassword() {
//   const router = useRouter();

//   const [oldPassword, setOldPassword] = useState("");
//   const [newPassword, setNewPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");

//   const [errors, setErrors] = useState({
//     oldPassword: "",
//     newPassword: "",
//     confirmPassword: "",
//   });

//   const validate = () => {
//     let valid = true;
//     const newErrors = { oldPassword: "", newPassword: "", confirmPassword: "" };

//     if (!oldPassword) {
//       newErrors.oldPassword = "Old password is required";
//       valid = false;
//     }

//     if (!newPassword) {
//       newErrors.newPassword = "New password is required";
//       valid = false;
//     } else if (newPassword.length < 6) {
//       newErrors.newPassword = "Password must be at least 6 characters";
//       valid = false;
//     }

//     if (!confirmPassword) {
//       newErrors.confirmPassword = "Please confirm your new password";
//       valid = false;
//     } else if (newPassword !== confirmPassword) {
//       newErrors.confirmPassword = "Passwords do not match";
//       valid = false;
//     }

//     setErrors(newErrors);
//     return valid;
//   };

//   const handleChangePassword = () => {
//     if (!validate()) return;

//     // 🔥 Call API here
//     Alert.alert("Success", "Password changed successfully!");
//   };

//   return (
//     <SafeAreaView className="flex-1 bg-[#0F4C5C]">
//       {/* HEADER */}
//       <View className="px-6 pt-10 pb-6">
//         <View className="flex-row items-center">
//           <Ionicons
//             name="chevron-back"
//             size={22}
//             color="white"
//             onPress={() => router.back()}
//           />
//           <Text className="text-xl font-semibold text-white ml-3">
//             Change Password
//           </Text>
//         </View>
//       </View>

//       {/* CONTENT */}
//       <View className="flex-1 bg-gray-100 rounded-t-[28px] px-6 pt-8">
//         <View className="bg-white rounded-2xl shadow-sm p-6 mb-6">
//           {/* Old Password */}
//           <View className="mb-5">
//             <Text className="text-gray-600 text-sm mb-2 ml-1">
//               Old Password
//             </Text>
//             <View className="flex-row items-center bg-gray-50 rounded-xl px-4 border border-gray-200">
//               <Ionicons name="lock-closed-outline" size={20} color="#9ca3af" />
//               <TextInput
//                 className="flex-1 py-4 px-3 text-gray-800"
//                 placeholder="Enter old password"
//                 placeholderTextColor="#9ca3af"
//                 secureTextEntry
//                 value={oldPassword}
//                 onChangeText={setOldPassword}
//               />
//             </View>
//             {errors.oldPassword ? (
//               <Text className="text-red-500 text-xs mt-1 ml-1">
//                 {errors.oldPassword}
//               </Text>
//             ) : null}
//           </View>

//           {/* New Password */}
//           <View className="mb-5">
//             <Text className="text-gray-600 text-sm mb-2 ml-1">
//               New Password
//             </Text>
//             <View className="flex-row items-center bg-gray-50 rounded-xl px-4 border border-gray-200">
//               <Ionicons name="lock-closed-outline" size={20} color="#9ca3af" />
//               <TextInput
//                 className="flex-1 py-4 px-3 text-gray-800"
//                 placeholder="Enter new password"
//                 placeholderTextColor="#9ca3af"
//                 secureTextEntry
//                 value={newPassword}
//                 onChangeText={setNewPassword}
//               />
//             </View>
//             {errors.newPassword ? (
//               <Text className="text-red-500 text-xs mt-1 ml-1">
//                 {errors.newPassword}
//               </Text>
//             ) : null}
//           </View>

//           {/* Confirm Password */}
//           <View className="mb-2">
//             <Text className="text-gray-600 text-sm mb-2 ml-1">
//               Confirm Password
//             </Text>
//             <View className="flex-row items-center bg-gray-50 rounded-xl px-4 border border-gray-200">
//               <Ionicons name="lock-closed-outline" size={20} color="#9ca3af" />
//               <TextInput
//                 className="flex-1 py-4 px-3 text-gray-800"
//                 placeholder="Confirm new password"
//                 placeholderTextColor="#9ca3af"
//                 secureTextEntry
//                 value={confirmPassword}
//                 onChangeText={setConfirmPassword}
//               />
//             </View>
//             {errors.confirmPassword ? (
//               <Text className="text-red-500 text-xs mt-1 ml-1">
//                 {errors.confirmPassword}
//               </Text>
//             ) : null}
//           </View>
//         </View>

//         {/* BUTTON */}
//         <TouchableOpacity
//           activeOpacity={0.7}
//           className="bg-[#B8964A] py-4 rounded-xl shadow-sm mb-4"
//           onPress={handleChangePassword}
//         >
//           <Text className="text-white text-center font-semibold text-base">
//             Change Password
//           </Text>
//         </TouchableOpacity>
//       </View>
//     </SafeAreaView>
//   );
// }

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ChangePassword() {
  const router = useRouter();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [errors, setErrors] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const validate = () => {
    let valid = true;
    const newErrors = { oldPassword: "", newPassword: "", confirmPassword: "" };

    if (!oldPassword) {
      newErrors.oldPassword = "Old password is required";
      valid = false;
    }

    if (!newPassword) {
      newErrors.newPassword = "New password is required";
      valid = false;
    } else if (newPassword.length < 6) {
      newErrors.newPassword = "Password must be at least 6 characters";
      valid = false;
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your new password";
      valid = false;
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleChangePassword = () => {
    if (!validate()) return;
    Alert.alert("Success", "Password changed successfully!");
  };

  return (
    <SafeAreaView className="flex-1 bg-[#0F4C5C]">
      {/* HEADER */}
      <View className="px-6 pt-4 pb-6">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={40} color="white" />
          </TouchableOpacity>
          <Text className="text-xl font-semibold text-white ml-3">
            Change Password
          </Text>
        </View>
      </View>

      {/* CONTENT */}
      <View className="flex-1 bg-gray-100 rounded-t-[28px] px-6 pt-8">
        <View className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          {/* Old Password */}
          <View className="mb-5">
            <Text className="text-gray-600 text-sm mb-2 ml-1">
              Old Password
            </Text>
            <View className="flex-row items-center bg-gray-50 rounded-xl px-4 border border-gray-200">
              <Ionicons name="lock-closed-outline" size={20} color="#9ca3af" />
              <TextInput
                className="flex-1 py-4 px-3 text-gray-800"
                placeholder="Enter old password"
                placeholderTextColor="#9ca3af"
                secureTextEntry={!showOld}
                value={oldPassword}
                onChangeText={setOldPassword}
              />
              <TouchableOpacity onPress={() => setShowOld((v) => !v)}>
                <Ionicons
                  name={showOld ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color="#9ca3af"
                />
              </TouchableOpacity>
            </View>
            {errors.oldPassword ? (
              <Text className="text-red-500 text-xs mt-1 ml-1">
                {errors.oldPassword}
              </Text>
            ) : null}
          </View>

          {/* New Password */}
          <View className="mb-5">
            <Text className="text-gray-600 text-sm mb-2 ml-1">
              New Password
            </Text>
            <View className="flex-row items-center bg-gray-50 rounded-xl px-4 border border-gray-200">
              <Ionicons name="lock-closed-outline" size={20} color="#9ca3af" />
              <TextInput
                className="flex-1 py-4 px-3 text-gray-800"
                placeholder="Enter new password"
                placeholderTextColor="#9ca3af"
                secureTextEntry={!showNew}
                value={newPassword}
                onChangeText={setNewPassword}
              />
              <TouchableOpacity onPress={() => setShowNew((v) => !v)}>
                <Ionicons
                  name={showNew ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color="#9ca3af"
                />
              </TouchableOpacity>
            </View>
            {errors.newPassword ? (
              <Text className="text-red-500 text-xs mt-1 ml-1">
                {errors.newPassword}
              </Text>
            ) : null}
          </View>

          {/* Confirm Password */}
          <View className="mb-2">
            <Text className="text-gray-600 text-sm mb-2 ml-1">
              Confirm Password
            </Text>
            <View className="flex-row items-center bg-gray-50 rounded-xl px-4 border border-gray-200">
              <Ionicons name="lock-closed-outline" size={20} color="#9ca3af" />
              <TextInput
                className="flex-1 py-4 px-3 text-gray-800"
                placeholder="Confirm new password"
                placeholderTextColor="#9ca3af"
                secureTextEntry={!showConfirm}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
              <TouchableOpacity onPress={() => setShowConfirm((v) => !v)}>
                <Ionicons
                  name={showConfirm ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color="#9ca3af"
                />
              </TouchableOpacity>
            </View>
            {errors.confirmPassword ? (
              <Text className="text-red-500 text-xs mt-1 ml-1">
                {errors.confirmPassword}
              </Text>
            ) : null}
          </View>
        </View>

        {/* BUTTON */}
        <TouchableOpacity
          activeOpacity={0.7}
          className="bg-[#B8964A] py-4 rounded-xl shadow-sm mb-4"
          onPress={handleChangePassword}
        >
          <Text className="text-white text-center font-semibold text-base">
            Change Password
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
