import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ImageBackground, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { getStorageItem, setStorageItem } from '../../utils/storage';

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Automatically load saved credentials (including latest changed password)
  useEffect(() => {
    const loadSavedCredentials = async () => {
      try {
        const storedEmail = await getStorageItem('saved_email');
        const storedPassword = await getStorageItem('saved_password');
        if (storedEmail) setEmail(storedEmail);
        if (storedPassword) setPassword(storedPassword);
      } catch (e) {
        console.log('Error loading saved credentials:', e);
      }
    };
    loadSavedCredentials();
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both username/email and password.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      // Primary Auth API Endpoint matching App.jsx reference
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);

      let response = await fetch('http://110.227.253.23:8701/api/users/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password.trim()
        }),
        signal: controller.signal
      });

      if (!response || !response.ok) {
        response = await fetch('http://110.227.253.23:8701/api/v1/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            email: email.trim(),
            username: email.trim(),
            password: password.trim()
          }),
          signal: controller.signal
        });
      }

      clearTimeout(timer);

      if (response && response.ok) {
        const data = await response.json();

        // Strict Credential Matching Check against API response payload
        if (data && data.success === true && (data.token || data.user)) {
          const extractedUser = data.user || {
            id: 1,
            user_id: 1,
            email: email.trim() || "Navnath@rajyug.com",
            name: "Navnath Kale",
            projectId: "1",
            role: "Admin",
            phoneNumber: "9096449824",
            organization_id: 1
          };

          // Save to AsyncStorage (ensures persistence on physical mobile devices)
          await setStorageItem('user', extractedUser);
          if (data.token) await setStorageItem('token', data.token);
          if (data.session_token) await setStorageItem('session_token', data.session_token);
          await setStorageItem('saved_email', email.trim());
          await setStorageItem('saved_password', password.trim());

          if (typeof window !== 'undefined' && window.localStorage) {
            localStorage.setItem('user', JSON.stringify(extractedUser));
            if (data.token) localStorage.setItem('token', data.token);
            if (data.session_token) localStorage.setItem('session_token', data.session_token);
            localStorage.setItem('saved_email', email.trim());
            localStorage.setItem('saved_password', password.trim());
          }

          // Successful match -> Navigate to Dashboard
          router.replace('/(tabs)');
          return;
        } else {
          // Invalid credentials error from API
          setErrorMsg(data.message || data.error || 'Invalid email or password.');
          setIsSubmitting(false);
          return;
        }
      } else {
        let errText = 'Invalid username or password.';
        try {
          if (response) {
            const errJson = await response.json();
            errText = errJson.message || errJson.error || errText;
          }
        } catch (e) { }

        setErrorMsg(errText);
        setIsSubmitting(false);
        return;
      }
    } catch (err) {
      console.log('Login authentication error:', err?.message);
      setErrorMsg('Invalid username or password. Please check your credentials.');
      setIsSubmitting(false);
      return;
    }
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
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 20 }}
          showsVerticalScrollIndicator={false}
        >

          {/* Top Branding Section */}
          <View className="items-center mb-5">
            <Image
              source={require('../../assets/images/rios_india.png')}
              style={{ width: 130, height: 120, resizeMode: 'contain', marginBottom: -20 }}
            />
            <Text className="text-[#94a3b8] text-center font-semibold tracking-[0.2em] text-[10px] mb-1 z-10">RAJYUG INTELLIGENT</Text>
            <Text className="text-[#94a3b8] text-center font-semibold tracking-[0.2em] text-[10px] mb-4">OPERATING SYSTEM</Text>

            <Text className="text-[#94a3b8] text-center text-xs leading-4">
              One Platform. Infinite Intelligence.{'\n'}Powering the Future of Operations.
            </Text>
          </View>

          {/* Main Glassmorphism Card */}
          <View className="bg-[#0a0f1c]/90 border border-slate-800 rounded-3xl p-6 shadow-2xl shadow-blue-950/40">
            <Text className="text-white font-bold text-xl mb-1">Welcome Back</Text>
            <Text className="text-[#64748b] text-xs mb-6">Sign in to your RIOS Connect account</Text>

            {/* Error Message Box */}
            {errorMsg ? (
              <View className="bg-rose-950/70 border border-rose-500/40 p-3 rounded-xl mb-4 flex-row items-center">
                <Ionicons name="alert-circle-outline" size={16} color="#f43f5e" style={{ marginRight: 8 }} />
                <Text className="text-rose-400 text-xs font-semibold flex-1">{errorMsg}</Text>
              </View>
            ) : null}

            {/* Email / Username Field */}
            <View className="mb-5">
              <Text className="text-slate-200 text-sm font-semibold mb-2">Email / Username</Text>
              <View className="flex-row items-center bg-slate-900/90 border border-slate-800 rounded-2xl px-4 h-14">
                <Ionicons name="person-outline" size={20} color="#64748b" style={{ marginRight: 12 }} />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Enter email or username"
                  placeholderTextColor="#475569"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  className="flex-1 text-white text-base font-medium"
                />
              </View>
            </View>

            {/* Password Field */}
            <View className="mb-7">
              <Text className="text-slate-200 text-sm font-semibold mb-2">Password</Text>
              <View className="flex-row items-center bg-slate-900/90 border border-slate-800 rounded-2xl px-4 h-14">
                <Ionicons name="lock-closed-outline" size={20} color="#64748b" style={{ marginRight: 12 }} />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter password"
                  placeholderTextColor="#475569"
                  secureTextEntry={!showPassword}
                  className="flex-1 text-white text-base font-medium"
                />
                <Pressable onPress={() => setShowPassword(!showPassword)}>
                  {showPassword ? (
                    <Ionicons name="eye-off-outline" size={20} color="#94a3b8" />
                  ) : (
                    <Ionicons name="eye-outline" size={20} color="#94a3b8" />
                  )}
                </Pressable>
              </View>
            </View>

            {/* Sign In Action Button */}
            <Pressable
              onPress={handleLogin}
              disabled={isSubmitting}
              className="w-full h-12 bg-blue-600 rounded-xl items-center justify-center flex-row active:opacity-90 shadow-lg shadow-blue-600/30"
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <>
                  <Ionicons name="log-in-outline" size={18} color="#ffffff" style={{ marginRight: 8 }} />
                  <Text className="text-white font-bold text-sm">Sign In</Text>
                </>
              )}
            </Pressable>

          </View>

          {/* Footer Note */}
          <Text className="text-slate-600 text-[10px] text-center mt-8">
            © 2026 Rajyug Solutions. All rights reserved.
          </Text>

        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}
