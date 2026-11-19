import React, { useState } from 'react';
import { 
  View, Text, TextInput, KeyboardAvoidingView, Platform, 
  Pressable, ScrollView, ActivityIndicator 
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { API_URLS } from '../../utils/config';
import { getStorageItem, setStorageItem } from '../../utils/storage';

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
      setErrorMsg('Please enter your current password.');
      return;
    }
    if (!newPassword || newPassword.length < 8) {
      setErrorMsg('New password must be at least 8 characters long.');
      return;
    }

    const hasUpper = /[A-Z]/.test(newPassword);
    const hasLower = /[a-z]/.test(newPassword);
    const hasNumber = /[0-9]/.test(newPassword);
    const hasSpecial = /[^A-Za-z0-9]/.test(newPassword);

    if (!hasUpper || !hasLower || !hasNumber || !hasSpecial) {
      setErrorMsg('Password must include uppercase, lowercase, a number, and a special character (e.g. Test@1234).');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirm password do not match.');
      return;
    }

    if (oldPassword.trim() === newPassword.trim()) {
      setErrorMsg('New password cannot be the same as your current password.');
      return;
    }

    setLoading(true);

    try {
      const token = await getStorageItem('token');
      const storedUserStr = await getStorageItem('user');
      let userId = 1;
      let email = '';

      if (storedUserStr) {
        try {
          const u = typeof storedUserStr === 'string' ? JSON.parse(storedUserStr) : storedUserStr;
          userId = u.user_id || u.id || userId;
          email = u.email || '';
        } catch (e) { }
      }

      const authBase = API_URLS?.AUTH || 'http://110.227.253.23:8701';
      const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'x-user-id': String(userId),
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);

      const response = await fetch(`${authBase}/api/users/change-password`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          currentPassword: oldPassword.trim(),
          newPassword: newPassword.trim(),
          confirmPassword: confirmPassword.trim(),
        }),
        signal: controller.signal,
      });

      clearTimeout(timer);
      const data = await response.json().catch(() => null);

      if (response.ok && data && (data.success === true || data.status === 'success')) {
        // Save the latest password into device storage so it is remembered everywhere
        await setStorageItem('saved_password', newPassword.trim());
        await setStorageItem('user_password', newPassword.trim());

        if (typeof window !== 'undefined' && window.localStorage) {
          localStorage.setItem('saved_password', newPassword.trim());
          localStorage.setItem('user_password', newPassword.trim());
        }

        setLoading(false);
        setSuccess(true);
      } else {
        const errorText = data?.message || data?.error || 'Failed to change password. Please check your current password.';
        setLoading(false);
        setErrorMsg(errorText);
      }
    } catch (err) {
      console.log('Change password API error:', err?.message);
      setLoading(false);
      setErrorMsg('Network error. Unable to connect to server. Please try again.');
    }
  };

  return (
    <View className="flex-1 bg-[#020617]">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {/* Header */}
        <View className="flex-row items-center px-4 pt-14 pb-4 bg-[#0b1121] border-b border-[#1e293b]">
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 rounded-xl bg-slate-800/80 items-center justify-center mr-3 border border-slate-700/60"
            hitSlop={8}
          >
            <Ionicons name="chevron-back-outline" size={20} color="#ffffff" />
          </Pressable>
          <View>
            <Text className="text-white font-bold text-lg tracking-tight">Change Password</Text>
            <Text className="text-slate-400 text-xs">Update your RIOS Connect security credentials</Text>
          </View>
        </View>

        <ScrollView 
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingVertical: 24 }}
          showsVerticalScrollIndicator={false}
        >
          {success ? (
            <View className="items-center justify-center py-12 px-5 bg-[#0a0f1c] rounded-3xl border border-emerald-500/40 shadow-xl shadow-emerald-950/20">
              <View className="w-16 h-16 rounded-full bg-emerald-950/80 items-center justify-center mb-4 border border-emerald-500/50">
                <Ionicons name="checkmark-circle-outline" size={38} color="#10b981" />
              </View>
              <Text className="text-white font-bold text-xl mb-2 text-center">Password Changed & Saved!</Text>
              <Text className="text-slate-300 text-xs text-center mb-6 leading-5 px-3">
                Your new password has been securely updated in the system database and saved on your device.
              </Text>
              <Pressable
                onPress={() => router.back()}
                className="w-full py-3.5 bg-blue-600 rounded-xl items-center justify-center active:opacity-90 shadow-lg shadow-blue-600/30"
              >
                <Text className="text-white font-bold text-sm">Back to Profile</Text>
              </Pressable>
            </View>
          ) : (
            <View className="bg-[#0a0f1c] border border-[#1e293b] rounded-3xl p-5 shadow-2xl shadow-blue-950/30">
              
              <Text className="text-white font-bold text-base mb-1">Update Security Credentials</Text>
              <Text className="text-slate-400 text-xs mb-6">
                Enter your current password and your new password.
              </Text>

              {/* Error Alert Box */}
              {errorMsg ? (
                <View className="bg-rose-950/80 border border-rose-500/50 p-3 rounded-xl mb-4 flex-row items-center">
                  <Ionicons name="alert-circle-outline" size={16} color="#f43f5e" style={{ marginRight: 8 }} />
                  <Text className="text-rose-300 text-xs font-semibold flex-1 leading-4">{errorMsg}</Text>
                </View>
              ) : null}

              {/* 1. Old Password Input */}
              <View className="mb-4">
                <Text className="text-slate-300 text-xs font-semibold mb-1.5">Current Password</Text>
                <View className="flex-row items-center bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 h-12">
                  <Ionicons name="lock-closed-outline" size={16} color="#64748b" style={{ marginRight: 10 }} />
                  <TextInput
                    value={oldPassword}
                    onChangeText={setOldPassword}
                    placeholder="Enter current password"
                    placeholderTextColor="#475569"
                    secureTextEntry={!showOldPassword}
                    className="flex-1 text-white text-sm"
                  />
                  <Pressable onPress={() => setShowOldPassword(!showOldPassword)}>
                    {showOldPassword ? <Ionicons name="eye-off-outline" size={16} color="#94a3b8" /> : <Ionicons name="eye-outline" size={16} color="#94a3b8" />}
                  </Pressable>
                </View>
              </View>

              {/* 2. New Password Input */}
              <View className="mb-4">
                <Text className="text-slate-300 text-xs font-semibold mb-1.5">New Password</Text>
                <View className="flex-row items-center bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 h-12">
                  <Ionicons name="key-outline" size={16} color="#64748b" style={{ marginRight: 10 }} />
                  <TextInput
                    value={newPassword}
                    onChangeText={setNewPassword}
                    placeholder="Enter new strong password"
                    placeholderTextColor="#475569"
                    secureTextEntry={!showNewPassword}
                    className="flex-1 text-white text-sm"
                  />
                  <Pressable onPress={() => setShowNewPassword(!showNewPassword)}>
                    {showNewPassword ? <Ionicons name="eye-off-outline" size={16} color="#94a3b8" /> : <Ionicons name="eye-outline" size={16} color="#94a3b8" />}
                  </Pressable>
                </View>
              </View>

              {/* Password Requirements Guide */}
              <View className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3 mb-4">
                <Text className="text-slate-400 text-[11px] font-semibold mb-1">Password must contain:</Text>
                <Text className="text-slate-400 text-[10px] leading-4">
                  • At least 8 characters{'\n'}
                  • Uppercase (A-Z) and Lowercase (a-z) letters{'\n'}
                  • At least one number (0-9) and one special symbol (@, #, $, etc.)
                </Text>
              </View>

              {/* 3. Confirm New Password Input */}
              <View className="mb-6">
                <Text className="text-slate-300 text-xs font-semibold mb-1.5">Confirm New Password</Text>
                <View className="flex-row items-center bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 h-12">
                  <Ionicons name="key-outline" size={16} color="#64748b" style={{ marginRight: 10 }} />
                  <TextInput
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Re-enter new password"
                    placeholderTextColor="#475569"
                    secureTextEntry={!showConfirmPassword}
                    className="flex-1 text-white text-sm"
                  />
                  <Pressable onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                    {showConfirmPassword ? <Ionicons name="eye-off-outline" size={16} color="#94a3b8" /> : <Ionicons name="eye-outline" size={16} color="#94a3b8" />}
                  </Pressable>
                </View>
              </View>

              {/* Submit Button */}
              <Pressable
                onPress={handleChangePassword}
                disabled={loading}
                className="w-full h-12 bg-blue-600 active:bg-blue-700 rounded-xl items-center justify-center flex-row shadow-lg shadow-blue-600/30"
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text className="text-white font-bold text-sm">Save & Update Password</Text>
                )}
              </Pressable>

            </View>
          )}

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
