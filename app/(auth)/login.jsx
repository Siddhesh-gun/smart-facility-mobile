import { useRouter } from 'expo-router';
import { AlertCircle, Eye, EyeOff, Lock, LogIn, User } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Image, ImageBackground, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both username/email and password.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);

      let response = null;

      try {
        response = await fetch('http://110.227.253.23:8701/api/users/login', {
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
      } catch (e) {
        console.log('First login fetch attempt error:', e);
      }

      if (!response || !response.ok) {
        try {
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
        } catch (e) {
          console.log('Second login fetch attempt error:', e);
        }
      }

      clearTimeout(timer);

      if (response && response.ok) {
        let data = {};
        try {
          data = await response.json();
        } catch (e) {
          data = {};
        }

        if (data && (data.success !== false)) {
          const extractedUser = data.user || data.data || {
            id: 1,
            user_id: 1,
            email: email.trim(),
            name: email.trim().split('@')[0] || "User",
            role: "Admin",
            phoneNumber: "9096449824",
            organization_id: 1
          };

          try {
            if (typeof localStorage !== 'undefined' && localStorage) {
              localStorage.setItem('user', JSON.stringify(extractedUser));
              if (data.token) localStorage.setItem('token', data.token);
              if (data.session_token) localStorage.setItem('session_token', data.session_token);
            }
          } catch (e) {
            console.log('Storage save warning:', e);
          }

          router.replace('/(tabs)');
          return;
        } else {
          setErrorMsg(data.message || data.error || 'Invalid email or password.');
          setIsSubmitting(false);
          return;
        }
      } else if (response) {
        let errText = 'Invalid username or password.';
        try {
          const errJson = await response.json();
          errText = errJson.message || errJson.error || errText;
        } catch (e) { }

        setErrorMsg(errText);
        setIsSubmitting(false);
        return;
      } else {
        setErrorMsg('Network Connection Error: Server at http://110.227.253.23:8701 is unreachable. Please check your internet connection.');
        setIsSubmitting(false);
        return;
      }
    } catch (err) {
      console.log('Login authentication error:', err);
      setErrorMsg('Network Error: Unable to reach authentication server. Please check your internet connection.');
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
                <AlertCircle size={16} color="#f43f5e" className="mr-2" />
                <Text className="text-rose-400 text-xs font-semibold flex-1">{errorMsg}</Text>
              </View>
            ) : null}

            {/* Email / Username Field */}
            <View className="mb-5">
              <Text className="text-slate-200 text-sm font-semibold mb-2">Email / Username</Text>
              <View className="flex-row items-center bg-slate-900/90 border border-slate-800 rounded-2xl px-4 h-14">
                <User size={20} color="#64748b" className="mr-3" />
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
                <Lock size={20} color="#64748b" className="mr-3" />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter password"
                  placeholderTextColor="#475569"
                  secureTextEntry={!showPassword}
                  className="flex-1 text-white text-base font-medium"
                />
                <Pressable onPress={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={20} color="#94a3b8" /> : <Eye size={20} color="#94a3b8" />}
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
                  <LogIn size={18} color="#ffffff" className="mr-2" />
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
