import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, Image, Modal, Alert } from 'react-native';
import { 
  Pencil, BadgeCheck, Mail, Phone, 
  Briefcase, Badge, Shield, Calendar, User, 
  Lock, LogOut, ChevronRight, MessageCircle, Info, Camera, ImageIcon, X, FolderGit2, Building2
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';

export default function Profile() {
  const router = useRouter();

  const [userData, setUserData] = useState({
    id: 1,
    user_id: 1,
    email: "Navnath@rajyug.com",
    name: "Navnath Kale",
    projectId: "1",
    role: "Admin",
    phoneNumber: "9096449824",
    organization_id: 1
  });

  const [avatarUri, setAvatarUri] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    const fetchApiUser = async () => {
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          const storedUserStr = localStorage.getItem('user');
          if (storedUserStr) {
            const parsed = JSON.parse(storedUserStr);
            setUserData(parsed);
          }

          const token = localStorage.getItem('token');
          if (token) {
            // Attempt to fetch latest profile data from API endpoint if available
            try {
              const res = await fetch('http://110.227.253.23:8701/api/users/profile', {
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Accept': 'application/json'
                }
              });
              if (res.ok) {
                const liveData = await res.json();
                if (liveData && (liveData.user || liveData.data)) {
                  const updatedUser = liveData.user || liveData.data;
                  setUserData(updatedUser);
                  localStorage.setItem('user', JSON.stringify(updatedUser));
                }
              }
            } catch (apiErr) {
              // Gracefully continue using stored API user data
            }
          }
        }
      } catch (err) {
        console.log('Error reading stored API user:', err);
      }
    };

    fetchApiUser();
  }, []);

  const displayAvatar = avatarUri || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name || 'User')}&background=1e3a8a&color=fff&size=200`;

  // Take photo with Camera
  const handleTakePhoto = async () => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert("Permission Required", "Camera permission is needed to take a live photo.");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      setModalVisible(false);

      if (!result.canceled && result.assets && result.assets.length > 0 && result.assets[0].uri) {
        setAvatarUri(result.assets[0].uri);
      }
    } catch (err) {
      console.log("Error taking photo:", err);
      setModalVisible(false);
    }
  };

  // Pick photo from Gallery
  const handlePickFromGallery = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert("Permission Required", "Gallery permission is needed to select a photo.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      setModalVisible(false);

      if (!result.canceled && result.assets && result.assets.length > 0 && result.assets[0].uri) {
        setAvatarUri(result.assets[0].uri);
      }
    } catch (err) {
      console.log("Error picking image:", err);
      setModalVisible(false);
    }
  };

  return (
    <View className="flex-1 bg-[#020617]">
      {/* Header section matching Solutions and Alerts tabs */}
      <View className="px-5 pt-16 pb-4">
        <Text className="text-white text-[28px] font-bold tracking-tight">Profile</Text>
        <Text className="text-[#94a3b8] text-sm mt-1">Manage your account information and preferences.</Text>
      </View>

      <ScrollView 
        className="flex-1" 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120, paddingTop: 8 }}
      >

        {/* Hero User Card */}
        <View className="mx-4 bg-[#0a0f1c] border border-[#1e3a8a]/60 rounded-3xl p-5 mb-8 shadow-2xl shadow-blue-900/20">
          
          <View className="flex-row items-center mb-6">
            {/* Avatar Section with Edit Badge */}
            <Pressable onPress={() => setModalVisible(true)} className="relative mr-4">
              <View className="w-20 h-20 rounded-full border-2 border-[#3b82f6] items-center justify-center overflow-hidden bg-[#1e293b]">
                <Image 
                  source={{ uri: displayAvatar }} 
                  style={{ width: '100%', height: '100%' }}
                />
                <View className="absolute inset-0 bg-[#3b82f6]/10" />
              </View>

              {/* Glowing Edit Badge */}
              <View className="absolute bottom-0 right-0 w-7 h-7 bg-[#3b82f6] border-2 border-[#0a0f1c] rounded-full items-center justify-center shadow-lg">
                <Pencil size={12} color="#ffffff" />
              </View>
            </Pressable>

            {/* Dynamic Info Section from Login Data */}
            <View className="flex-1">
              <View className="flex-row items-center mb-1">
                <Text className="text-white font-bold text-lg mr-2" numberOfLines={1} adjustsFontSizeToFit>
                  {userData.name || 'User'}
                </Text>
                <BadgeCheck size={14} color="#3b82f6" />
              </View>

              <Text className="text-[#3b82f6] text-xs font-semibold uppercase tracking-wider mb-1">
                {userData.role || 'user'}
              </Text>
              
              <Text className="text-[#64748b] text-[10px] mb-3">
                Rajyug Solutions Pvt. Ltd.
              </Text>

              <View className="flex-row items-center mb-1.5">
                <Mail size={10} color="#94a3b8" />
                <Text className="text-[#94a3b8] text-[10px] ml-2" numberOfLines={1}>
                  {userData.email || 'Navnath@rajyug.com'}
                </Text>
              </View>

              <View className="flex-row items-center">
                <Phone size={10} color="#94a3b8" />
                <Text className="text-[#94a3b8] text-[10px] ml-2" numberOfLines={1}>
                  +91 {userData.phoneNumber || '9096449824'}
                </Text>
              </View>
            </View>
          </View>

          {/* Dynamic Footer Metrics Cards from Login Data */}
          <View className="flex-row border-t border-[#1e293b] pt-4 justify-between">
            
            {/* User ID */}
            <View className="items-center flex-1 border-r border-[#1e293b]/50 px-1">
              <View className="w-7 h-7 rounded-lg bg-[#1e3a8a]/30 items-center justify-center mb-2">
                <User size={12} color="#60a5fa" />
              </View>
              <Text className="text-[#64748b] text-[8px] mb-0.5 text-center">User ID</Text>
              <Text className="text-[#e2e8f0] text-[10px] font-semibold text-center">
                #{userData.user_id || userData.id || 1}
              </Text>
            </View>

            {/* Project ID */}
            <View className="items-center flex-1 border-r border-[#1e293b]/50 px-1">
              <View className="w-7 h-7 rounded-lg bg-[#1e3a8a]/30 items-center justify-center mb-2">
                <FolderGit2 size={12} color="#60a5fa" />
              </View>
              <Text className="text-[#64748b] text-[8px] mb-0.5 text-center">Project ID</Text>
              <Text className="text-[#e2e8f0] text-[10px] font-semibold text-center">
                #{userData.projectId || 1}
              </Text>
            </View>

            {/* Role */}
            <View className="items-center flex-1 border-r border-[#1e293b]/50 px-1">
              <View className="w-7 h-7 rounded-lg bg-[#1e3a8a]/30 items-center justify-center mb-2">
                <Shield size={12} color="#60a5fa" />
              </View>
              <Text className="text-[#64748b] text-[8px] mb-0.5 text-center">Role</Text>
              <Text className="text-[#e2e8f0] text-[10px] font-semibold text-center capitalize">
                {userData.role || 'user'}
              </Text>
            </View>

            {/* Organization ID */}
            <View className="items-center flex-1 px-1">
              <View className="w-7 h-7 rounded-lg bg-[#1e3a8a]/30 items-center justify-center mb-2">
                <Building2 size={12} color="#60a5fa" />
              </View>
              <Text className="text-[#64748b] text-[8px] mb-0.5 text-center">Org ID</Text>
              <Text className="text-[#e2e8f0] text-[10px] font-semibold text-center">
                #{userData.organization_id || 1}
              </Text>
            </View>

          </View>
        </View>

        {/* Action Cards List */}
        <View className="px-4 mb-8">
          
          {/* Change Password Card */}
          <Pressable 
            className="bg-[#0a0f1c] border border-[#1e293b] rounded-2xl p-4 mb-3 flex-row items-center active:opacity-80"
            onPress={() => router.push('/(auth)/change-password')}
          >
            <View className="w-10 h-10 rounded-xl bg-[#14532d]/20 items-center justify-center mr-3.5 border border-[#166534]/30">
              <Lock size={18} color="#4ade80" />
            </View>
            <View className="flex-1">
              <Text className="text-white text-xs font-semibold mb-0.5">Change Password</Text>
              <Text className="text-[#64748b] text-[10px]">Update your account password</Text>
            </View>
            <ChevronRight size={14} color="#475569" />
          </Pressable>

          {/* About Rajyug Solutions Card */}
          <Pressable 
            className="bg-[#0a0f1c] border border-[#1e293b] rounded-2xl p-4 mb-3 flex-row items-center active:opacity-80"
            onPress={() => router.push('/about')}
          >
            <View className="w-10 h-10 rounded-xl bg-[#0369a1]/20 items-center justify-center mr-3.5 border border-[#0369a1]/30">
              <Info size={18} color="#38bdf8" />
            </View>
            <View className="flex-1">
              <Text className="text-white text-xs font-semibold mb-0.5">About Rajyug Solutions</Text>
              <Text className="text-[#64748b] text-[10px]">Learn about RIOS and our modules</Text>
            </View>
            <ChevronRight size={14} color="#475569" />
          </Pressable>

          {/* Support Chat Card */}
          <Pressable 
            className="bg-[#0a0f1c] border border-[#1e293b] rounded-2xl p-4 mb-3 flex-row items-center active:opacity-80"
            onPress={() => router.push('/chat')}
          >
            <View className="w-10 h-10 rounded-xl bg-[#c026d3]/20 items-center justify-center mr-3.5 border border-[#c026d3]/30">
              <MessageCircle size={18} color="#e879f9" />
            </View>
            <View className="flex-1">
              <Text className="text-white text-xs font-semibold mb-0.5">Support Chat</Text>
              <Text className="text-[#64748b] text-[10px]">Talk to our team for issue solving</Text>
            </View>
            <ChevronRight size={14} color="#475569" />
          </Pressable>

          {/* Logout Card */}
          <Pressable 
            className="bg-[#0a0f1c] border border-[#1e293b] rounded-2xl p-4 mb-3 flex-row items-center active:opacity-80"
            onPress={() => {
              if (typeof window !== 'undefined' && window.localStorage) {
                localStorage.removeItem('user');
              }
              router.replace('/(auth)/login');
            }}
          >
            <View className="w-10 h-10 rounded-xl bg-[#450a0a]/30 items-center justify-center mr-3.5 border border-[#7f1d1d]/30">
              <LogOut size={18} color="#f87171" />
            </View>
            <View className="flex-1">
              <Text className="text-white text-xs font-semibold mb-0.5">Logout</Text>
              <Text className="text-[#64748b] text-[10px]">Securely logout from your account</Text>
            </View>
            <ChevronRight size={14} color="#475569" />
          </Pressable>

        </View>

      </ScrollView>

      {/* Profile Photo Picker Modal */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable 
          className="flex-1 bg-black/70 justify-end"
          onPress={() => setModalVisible(false)}
        >
          <Pressable 
            className="bg-[#0b1121] border-t border-slate-800 rounded-t-3xl p-6"
            onPress={(e) => e.stopPropagation()}
          >
            <View className="flex-row justify-between items-center mb-5">
              <Text className="text-white font-bold text-base">Change Profile Photo</Text>
              <Pressable 
                onPress={() => setModalVisible(false)}
                className="w-8 h-8 rounded-full bg-slate-800/80 items-center justify-center"
              >
                <X size={16} color="#94a3b8" />
              </Pressable>
            </View>

            {/* Option 1: Take Photo */}
            <Pressable 
              onPress={handleTakePhoto}
              className="flex-row items-center p-4 bg-slate-900 border border-slate-800 rounded-2xl mb-3 active:bg-slate-800"
            >
              <View className="w-10 h-10 rounded-xl bg-blue-950/60 border border-blue-500/40 items-center justify-center mr-3.5">
                <Camera size={20} color="#3b82f6" />
              </View>
              <View className="flex-1">
                <Text className="text-white font-bold text-sm">Take Photo</Text>
                <Text className="text-slate-400 text-xs mt-0.5">Use camera to capture a new picture</Text>
              </View>
              <ChevronRight size={16} color="#475569" />
            </Pressable>

            {/* Option 2: Choose from Gallery */}
            <Pressable 
              onPress={handlePickFromGallery}
              className="flex-row items-center p-4 bg-slate-900 border border-slate-800 rounded-2xl active:bg-slate-800"
            >
              <View className="w-10 h-10 rounded-xl bg-purple-950/60 border border-purple-500/40 items-center justify-center mr-3.5">
                <ImageIcon size={20} color="#c084fc" />
              </View>
              <View className="flex-1">
                <Text className="text-white font-bold text-sm">Choose from Gallery</Text>
                <Text className="text-slate-400 text-xs mt-0.5">Select a photo from your photo library</Text>
              </View>
              <ChevronRight size={16} color="#475569" />
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
