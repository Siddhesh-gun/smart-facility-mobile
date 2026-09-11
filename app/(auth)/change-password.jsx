import React, { useState } from 'react';
import { 
  View, Text, TextInput, KeyboardAvoidingView, Platform, 
  Pressable, ScrollView, ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function ChangePasswordScreen() {
  const router = useRouter();

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChangePassword = async () => {
    setErrorMsg('');
    
    if (!oldPassword.trim()) {
      setErrorMsg('Please enter your old password');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirm password do not match');
      return;
    }

    setLoading(true);

    try {
      // Simulate API call to update password
      await new Promise((resolve) => setTimeout(resolve, 1200));
      setLoading(false);
      setSuccess(true);
    } catch (err) {
      setLoading(false);
      setErrorMsg('Failed to change password. Please try again.');
    }
  };

  return (
    <View className="flex-1 bg-white">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        
        {/* Header */}
        <View className="flex-row items-center px-4 pt-12 pb-4 bg-white border-b border-slate-200">
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 rounded-xl bg-slate-100 items-center justify-center mr-3 border border-slate-200"
            hitSlop={8}
          >
            <Ionicons name="chevron-back-outline" size={20} color="#0f172a" />
          </Pressable>
          <Text className="text-slate-900 font-bold text-lg tracking-tight">Change Password</Text>
        </View>

        <ScrollView 
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingVertical: 24 }}
          showsVerticalScrollIndicator={false}
        >
          {success ? (
            <View className="items-center justify-center py-12 px-4 bg-white rounded-3xl border border-emerald-500/30 shadow-sm">
              <View className="w-16 h-16 rounded-full bg-emerald-100 items-center justify-center mb-4">
                <Ionicons name="checkmark-circle-outline" size={36} color="#10b981" />
              </View>
              <Text className="text-slate-900 font-bold text-xl mb-2 text-center">Password Changed!</Text>
              <Text className="text-slate-500 text-xs text-center mb-6 leading-5">
                Your password has been successfully updated. Use your new password on your next login.
              </Text>
              <Pressable
                onPress={() => router.back()}
                className="w-full py-3.5 bg-slate-900 rounded-xl items-center justify-center active:opacity-90"
              >
                <Text className="text-white font-bold text-sm">Back to Profile</Text>
              </Pressable>
            </View>
          ) : (
            <View className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm">
              
              <Text className="text-slate-900 font-bold text-base mb-1">Update Security Credentials</Text>
              <Text className="text-slate-500 text-xs mb-6">
                Please enter your current password along with your new password.
              </Text>

              {/* Error Alert */}
              {errorMsg ? (
                <View className="bg-rose-50 border border-rose-200 p-3 rounded-xl mb-4">
                  <Text className="text-rose-600 text-xs font-semibold text-center">{errorMsg}</Text>
                </View>
              ) : null}

              {/* 1. Old Password Input */}
              <View className="mb-4">
                <Text className="text-slate-700 text-xs font-semibold mb-1.5">Old Password</Text>
                <View className="flex-row items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 h-12">
                  <Ionicons name="lock-closed-outline" size={16} color="#64748b" style={{ marginRight: 10 }} />
                  <TextInput
                    value={oldPassword}
                    onChangeText={setOldPassword}
                    placeholder="Enter current password"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry={!showOldPassword}
                    className="flex-1 text-slate-900 text-sm"
                  />
                  <Pressable onPress={() => setShowOldPassword(!showOldPassword)}>
                    {showOldPassword ? <Ionicons name="eye-off-outline" size={16} color="#64748b" /> : <Ionicons name="eye-outline" size={16} color="#64748b" />}
                  </Pressable>
                </View>
              </View>

              {/* 2. New Password Input */}
              <View className="mb-4">
                <Text className="text-slate-700 text-xs font-semibold mb-1.5">New Password</Text>
                <View className="flex-row items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 h-12">
                  <Ionicons name="key-outline" size={16} color="#64748b" style={{ marginRight: 10 }} />
                  <TextInput
                    value={newPassword}
                    onChangeText={setNewPassword}
                    placeholder="Enter new password"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry={!showNewPassword}
                    className="flex-1 text-slate-900 text-sm"
                  />
                  <Pressable onPress={() => setShowNewPassword(!showNewPassword)}>
                    {showNewPassword ? <Ionicons name="eye-off-outline" size={16} color="#64748b" /> : <Ionicons name="eye-outline" size={16} color="#64748b" />}
                  </Pressable>
                </View>
              </View>

              {/* 3. Confirm New Password Input */}
              <View className="mb-6">
                <Text className="text-slate-700 text-xs font-semibold mb-1.5">Confirm New Password</Text>
                <View className="flex-row items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 h-12">
                  <Ionicons name="key-outline" size={16} color="#64748b" style={{ marginRight: 10 }} />
                  <TextInput
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Confirm new password"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry={!showConfirmPassword}
                    className="flex-1 text-slate-900 text-sm"
                  />
                  <Pressable onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                    {showConfirmPassword ? <Ionicons name="eye-off-outline" size={16} color="#64748b" /> : <Ionicons name="eye-outline" size={16} color="#64748b" />}
                  </Pressable>
                </View>
              </View>

              {/* Submit Button */}
              <Pressable
                onPress={handleChangePassword}
                disabled={loading}
                className="w-full h-12 bg-slate-900 rounded-xl items-center justify-center flex-row active:opacity-90"
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text className="text-white font-bold text-sm">Update Password</Text>
                )}
              </Pressable>

            </View>
          )}

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
