import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Bell } from 'lucide-react-native';
import { BlurView } from 'expo-blur';

export function Header({ title, showBack = false, rightIcon }) {
  const router = useRouter();
  
  return (
    <BlurView intensity={50} tint="dark" className="flex-row items-center justify-between px-6 py-4 pt-14 border-b border-white/5 z-50">
      <View className="flex-row items-center">
        {showBack && (
          <Pressable onPress={() => router.back()} className="mr-4 p-2 -ml-2 rounded-full active:bg-white/10">
            <ArrowLeft size={24} color="#f8fafc" />
          </Pressable>
        )}
        <Text className="text-text font-black text-2xl tracking-tighter">{title}</Text>
      </View>
      <View className="flex-row items-center">
        {rightIcon ? rightIcon : (
          <Pressable className="relative p-2 rounded-full bg-white/5 active:bg-white/10 border border-white/10">
            <Bell size={20} color="#f8fafc" />
            <View className="absolute top-2 right-2 w-2 h-2 bg-accent rounded-full shadow-lg shadow-accent/50" />
          </Pressable>
        )}
      </View>
    </BlurView>
  );
}
