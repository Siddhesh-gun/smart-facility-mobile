import React, { useState } from 'react';
import { View, Text, TextInput, KeyboardAvoidingView, Platform, Pressable, ScrollView, Image, ImageBackground, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function ForgotPasswordScreen() {
  const router = useRouter();

  const [step, setStep] = useState(1); // 1: Send OTP, 2: Verify OTP, 3: New Password, 4: Success
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Step 1: Send OTP
  const handleSendOtp = () => {
    if (!email.trim()) {
      setErrorMsg('Please enter your email or phone number');
      return;
    }
    setErrorMsg('');
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep(2);
    }, 1000);
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = () => {
    const enteredOtp = otp.join('');
    if (enteredOtp.length < 6) {
      setErrorMsg('Please enter all 6 digits of the OTP');
      return;
    }
    setErrorMsg('');
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep(3);
    }, 1000);
  };

  // Step 3: Reset Password
  const handleResetPassword = () => {
    if (!newPassword || newPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match');
      return;
    }
    setErrorMsg('');
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep(4);
    }, 1000);
  };

  // OTP Input Change Helper
  const handleOtpChange = (text, index) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);
  };

  return (
    <ImageBackground 
      source={require('../../assets/images/login_back.png')} 
      style={{ flex: 1, backgroundColor: '#020617' }}
      resizeMode="cover"
    >
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 40 }}
          showsVerticalScrollIndicator={false}
        >

          {/* Top Branding Section */}
          <View className="items-center mb-8 mt-4">
            <Image 
              source={require('../../assets/images/rios_india.png')} 
              style={{ width: 120, height: 120, resizeMode: 'contain', marginBottom: -24 }} 
            />
            <Text className="text-text-muted text-center font-semibold tracking-[0.2em] text-[10px] mb-1 z-10">RAJYUG INTELLIGENT</Text>
            <Text className="text-text-muted text-center font-semibold tracking-[0.2em] text-[10px] mb-6">OPERATING SYSTEM</Text>
            
            <Text className="text-[#94a3b8] text-center text-xs leading-5">
              One Platform. Infinite Intelligence.{'\n'}Powering the Future of Operations.
            </Text>
          </View>

          {/* Main Glassmorphism Card */}
          <View className="rounded-[2rem] border border-[#1e3a8a] bg-[#020817]/40 overflow-hidden relative mb-8 shadow-2xl shadow-blue-900/20 p-6 backdrop-blur-lg">
            
            {/* Header inside card */}
            <View className="mb-6 relative z-10 flex-row justify-between items-start">
              <View className="flex-1 pr-4">
                <Text className="text-[#3b82f6] text-sm font-bold mb-1">
                  {step === 1 && "Password Recovery"}
                  {step === 2 && "OTP Verification"}
                  {step === 3 && "Reset Password"}
                  {step === 4 && "Success"}
                </Text>
                <Text className="text-white font-bold text-3xl mb-2">
                  {step === 1 && "Forgot Password"}
                  {step === 2 && "Enter OTP"}
                  {step === 3 && "New Password"}
                  {step === 4 && "Password Reset"}
                </Text>
                <Text className="text-[#94a3b8] text-xs leading-4">
                  {step === 1 && "Enter your email or phone number to receive a 6-digit OTP code."}
                  {step === 2 && `Enter the 6-digit OTP code sent to ${email || 'your email'}.`}
                  {step === 3 && "Create a strong new password for your RIOS account."}
                  {step === 4 && "Your password has been successfully updated."}
                </Text>
              </View>
              
              {/* 3D Icon Graphic */}
              <View className="w-14 h-14 justify-center items-center opacity-90 mt-1">
                <View className="w-14 h-14 rounded-2xl bg-blue-500/20 border border-blue-500/40 justify-center items-center">
                  {step === 1 && <Ionicons name="mail-outline" size={26} color="#60a5fa" />}
                  {step === 2 && <Ionicons name="shield-checkmark-outline" size={26} color="#60a5fa" />}
                  {step === 3 && <Ionicons name="key-outline" size={26} color="#60a5fa" />}
                  {step === 4 && <Ionicons name="checkmark-circle-outline" size={26} color="#10b981" />}
                </View>
                <View className="absolute w-8 h-8 bg-blue-500/30 rounded-full blur-xl" />
              </View>
            </View>

            {/* Error Message */}
            {errorMsg !== '' && (
              <View className="bg-rose-950/50 border border-rose-500/40 rounded-xl p-3 mb-4">
                <Text className="text-rose-400 text-xs font-semibold text-center">{errorMsg}</Text>
              </View>
            )}

            {/* STEP 1: Email / Phone Input */}
            {step === 1 && (
              <>
                <View className="flex-row items-center bg-[#080f1e]/80 border border-[#1e293b] rounded-2xl px-5 h-[72px] mb-6">
                  <Ionicons name="mail-outline" size={22} color="#3b82f6" />
                  <View className="flex-1 ml-4 justify-center">
                    <Text className="text-[#64748b] text-[11px] font-semibold uppercase tracking-wider mb-0.5">Email / Phone Number</Text>
                    <TextInput 
                      className="text-white text-base font-medium p-0"
                      placeholder="Enter registered email or phone"
                      placeholderTextColor="#334155"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      value={email}
                      onChangeText={setEmail}
                      style={Platform.OS === 'web' ? { outlineStyle: 'none' } : {}}
                    />
                  </View>
                </View>

                <Pressable 
                  onPress={handleSendOtp} 
                  disabled={loading}
                  className="overflow-hidden rounded-xl h-14 active:opacity-80 mb-4"
                >
                  <LinearGradient
                    colors={['#3b82f6', '#1d4ed8']}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 1}}
                    className="flex-1 flex-row items-center justify-center"
                  >
                    {loading ? (
                      <ActivityIndicator color="#ffffff" />
                    ) : (
                      <>
                        <Ionicons name="send-outline" size={18} color="#ffffff" style={{ marginRight: 10 }} />
                        <Text className="text-white font-medium text-lg">Send OTP Code</Text>
                      </>
                    )}
                  </LinearGradient>
                </Pressable>
              </>
            )}

            {/* STEP 2: Enter 6-Digit OTP */}
            {step === 2 && (
              <>
                <View className="flex-row justify-between items-center mb-6">
                  {otp.map((digit, idx) => (
                    <View 
                      key={idx} 
                      className="w-11 h-14 bg-[#080f1e]/80 border border-[#1e293b] rounded-xl items-center justify-center"
                    >
                      <TextInput 
                        className="text-white text-xl font-bold text-center w-full h-full p-0"
                        maxLength={1}
                        keyboardType="number-pad"
                        value={digit}
                        onChangeText={(text) => handleOtpChange(text, idx)}
                        style={Platform.OS === 'web' ? { outlineStyle: 'none' } : {}}
                      />
                    </View>
                  ))}
                </View>

                <Pressable 
                  onPress={handleVerifyOtp} 
                  disabled={loading}
                  className="overflow-hidden rounded-xl h-14 active:opacity-80 mb-4"
                >
                  <LinearGradient
                    colors={['#3b82f6', '#1d4ed8']}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 1}}
                    className="flex-1 flex-row items-center justify-center"
                  >
                    {loading ? (
                      <ActivityIndicator color="#ffffff" />
                    ) : (
                      <>
                        <Ionicons name="shield-checkmark-outline" size={18} color="#ffffff" style={{ marginRight: 10 }} />
                        <Text className="text-white font-medium text-lg">Verify OTP</Text>
                      </>
                    )}
                  </LinearGradient>
                </Pressable>

                <View className="flex-row justify-between items-center mb-4 px-1">
                  <Text className="text-[#64748b] text-xs">Didn&apos;t receive code?</Text>
                  <Pressable onPress={handleSendOtp}>
                    <Text className="text-[#3b82f6] text-xs font-semibold">Resend OTP</Text>
                  </Pressable>
                </View>
              </>
            )}

            {/* STEP 3: Enter New Password */}
            {step === 3 && (
              <>
                <View className="flex-row items-center bg-[#080f1e]/80 border border-[#1e293b] rounded-2xl px-5 h-[72px] mb-4">
                  <Ionicons name="lock-closed-outline" size={22} color="#3b82f6" />
                  <View className="flex-1 ml-4 justify-center">
                    <Text className="text-[#64748b] text-[11px] font-semibold uppercase tracking-wider mb-0.5">New Password</Text>
                    <TextInput 
                      className="text-white text-base font-medium p-0"
                      placeholder="••••••••••••"
                      placeholderTextColor="#334155"
                      secureTextEntry={!showPassword}
                      value={newPassword}
                      onChangeText={setNewPassword}
                      style={Platform.OS === 'web' ? { outlineStyle: 'none' } : {}}
                    />
                  </View>
                  <Pressable className="p-2 opacity-50" onPress={() => setShowPassword(!showPassword)}>
                    {showPassword ? <Ionicons name="eye-off-outline" size={20} color="#94a3b8" /> : <Ionicons name="eye-outline" size={20} color="#94a3b8" />}
                  </Pressable>
                </View>

                <View className="flex-row items-center bg-[#080f1e]/80 border border-[#1e293b] rounded-2xl px-5 h-[72px] mb-6">
                  <Ionicons name="lock-closed-outline" size={22} color="#3b82f6" />
                  <View className="flex-1 ml-4 justify-center">
                    <Text className="text-[#64748b] text-[11px] font-semibold uppercase tracking-wider mb-0.5">Confirm New Password</Text>
                    <TextInput 
                      className="text-white text-base font-medium p-0"
                      placeholder="••••••••••••"
                      placeholderTextColor="#334155"
                      secureTextEntry={!showPassword}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      style={Platform.OS === 'web' ? { outlineStyle: 'none' } : {}}
                    />
                  </View>
                </View>

                <Pressable 
                  onPress={handleResetPassword} 
                  disabled={loading}
                  className="overflow-hidden rounded-xl h-14 active:opacity-80 mb-4"
                >
                  <LinearGradient
                    colors={['#3b82f6', '#1d4ed8']}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 1}}
                    className="flex-1 flex-row items-center justify-center"
                  >
                    {loading ? (
                      <ActivityIndicator color="#ffffff" />
                    ) : (
                      <>
                        <Ionicons name="key-outline" size={18} color="#ffffff" style={{ marginRight: 10 }} />
                        <Text className="text-white font-medium text-lg">Reset Password</Text>
                      </>
                    )}
                  </LinearGradient>
                </Pressable>
              </>
            )}

            {/* STEP 4: Success Message */}
            {step === 4 && (
              <View className="bg-emerald-950/40 border border-emerald-500/40 rounded-2xl p-5 mb-6 items-center">
                <View className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/40 items-center justify-center mb-3">
                  <Ionicons name="checkmark-circle-outline" size={32} color="#10b981" />
                </View>
                <Text className="text-white font-bold text-lg text-center mb-1">Password Changed!</Text>
                <Text className="text-slate-300 text-xs text-center leading-5 mb-5">
                  Your password has been successfully reset. You can now log into your RIOS account.
                </Text>
                
                <Pressable 
                  onPress={() => router.replace('/(auth)/login')} 
                  className="w-full overflow-hidden rounded-xl h-12 active:opacity-80"
                >
                  <LinearGradient
                    colors={['#10b981', '#047857']}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 1}}
                    className="flex-1 flex-row items-center justify-center"
                  >
                    <Text className="text-white font-bold text-base">Login Now</Text>
                  </LinearGradient>
                </Pressable>
              </View>
            )}

            {/* Back to Login Button */}
            <Pressable 
              onPress={() => router.replace('/(auth)/login')} 
              className="flex-row items-center justify-center py-2 mt-2"
            >
              <Ionicons name="arrow-back-outline" size={16} color="#60a5fa" style={{ marginRight: 8 }} />
              <Text className="text-[#3b82f6] text-sm font-semibold">Back to Login</Text>
            </Pressable>

          </View>

          {/* Footer Version */}
          <Text className="text-[#475569] text-center text-[10px] font-medium tracking-widest mt-auto mb-4">
            RIOS v1.0.0
          </Text>

        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}
