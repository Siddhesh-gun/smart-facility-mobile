import React from 'react';
import { View, Text, ScrollView, Pressable, Image, StyleSheet } from 'react-native';
import { ChevronLeft, Info, Factory, Cpu, ShieldCheck, Mail, Globe, MapPin } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function AboutPage() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-[#020617]">
      {/* Header */}
      <View className="flex-row items-center px-5 pt-14 pb-4 bg-[#0a0f1c] border-b border-[#1e293b]">
        <Pressable 
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-[#1e293b] items-center justify-center mr-4"
        >
          <ChevronLeft size={20} color="#e2e8f0" />
        </Pressable>
        <Text className="text-white font-bold text-xl">About Rajyug</Text>
      </View>

      <ScrollView className="flex-1" contentContainerStyle={{ padding: 20 }}>
        
        {/* Logo and Tagline */}
        <View className="items-center mt-6 mb-10">
          <Image 
            source={require('../assets/images/rios_india.png')} 
            style={{ width: 180, height: 60, resizeMode: 'contain' }} 
          />
          <Text className="text-[#94a3b8] text-center mt-4 px-6 leading-5">
            Empowering the future of manufacturing with the Rajyug Intelligent Operating System (RIOS).
          </Text>
        </View>

        {/* Our Solutions Section */}
        <Text className="text-white font-bold text-lg mb-4">Our Solutions</Text>
        
        <View className="bg-[#0b1121] rounded-2xl border border-[#1e293b] p-4 mb-8">
          <View className="flex-row items-center mb-4">
            <View className="w-10 h-10 rounded-xl bg-[#1e3a8a]/20 items-center justify-center mr-4 border border-[#1e3a8a]/30">
              <Cpu size={20} color="#60a5fa" />
            </View>
            <View className="flex-1">
              <Text className="text-white font-bold mb-1">AI Suite</Text>
              <Text className="text-[#64748b] text-xs leading-4">Advanced machine learning models optimizing factory workflows and automation.</Text>
            </View>
          </View>

          <View className="h-[1px] bg-[#1e293b] w-full mb-4" />

          <View className="flex-row items-center mb-4">
            <View className="w-10 h-10 rounded-xl bg-[#14532d]/20 items-center justify-center mr-4 border border-[#166534]/30">
              <Factory size={20} color="#4ade80" />
            </View>
            <View className="flex-1">
              <Text className="text-white font-bold mb-1">Intelligent Operations</Text>
              <Text className="text-[#64748b] text-xs leading-4">Real-time monitoring of assembly lines, transport, and workforce logistics.</Text>
            </View>
          </View>

          <View className="h-[1px] bg-[#1e293b] w-full mb-4" />

          <View className="flex-row items-center">
            <View className="w-10 h-10 rounded-xl bg-[#7f1d1d]/20 items-center justify-center mr-4 border border-[#991b1b]/30">
              <ShieldCheck size={20} color="#f87171" />
            </View>
            <View className="flex-1">
              <Text className="text-white font-bold mb-1">Safety & Surveillance</Text>
              <Text className="text-[#64748b] text-xs leading-4">AI-powered CCTV monitoring, safety gear detection, and compliance tracking.</Text>
            </View>
          </View>
        </View>

        {/* Contact Info */}
        <Text className="text-white font-bold text-lg mb-4">Contact Us</Text>
        <View className="bg-[#0b1121] rounded-2xl border border-[#1e293b] p-4 mb-8">
          <View className="flex-row items-center mb-3">
            <Globe size={16} color="#94a3b8" className="mr-3" />
            <Text className="text-[#cbd5e1] text-sm">www.rajyugsolutions.com</Text>
          </View>
          <View className="flex-row items-center mb-3">
            <Mail size={16} color="#94a3b8" className="mr-3" />
            <Text className="text-[#cbd5e1] text-sm">contact@rajyugsolutions.com</Text>
          </View>
          <View className="flex-row items-center">
            <MapPin size={16} color="#94a3b8" className="mr-3" />
            <Text className="text-[#cbd5e1] text-sm">Pune, Maharashtra, India</Text>
          </View>
        </View>

        {/* Version Info */}
        <View className="items-center pb-10">
          <Text className="text-[#475569] text-xs font-bold tracking-widest mb-1">RIOS CONNECT</Text>
          <Text className="text-[#475569] text-[10px]">Version 2.1.0 (Build 408)</Text>
        </View>

      </ScrollView>
    </View>
  );
}
