import React from 'react';
import { View, Text, ScrollView, Pressable, Image } from 'react-native';
import { ArrowRight } from 'lucide-react-native';
import { useRouter } from 'expo-router';

const solutionsData = [
  {
    id: 'attendance',
    title: 'Attendance\nMonitoring',
    subtitle: 'Track attendance in real-time with AI-powered insights.',
    color: '#2563eb', // Blue
    borderClass: 'border-[#1e3a8a]',
    bgClass: 'bg-[#0f172a]/80',
    bgImage: require('../../assets/images/face_bg.png'),
    route: '/(solutions)/attendance'
  },
  /* {
    id: 'person',
    title: 'Head Count',
    subtitle: 'Monitor entry and exit of personnel across all gates.',
    color: '#16a34a', // Green
    borderClass: 'border-[#14532d]',
    bgClass: 'bg-[#052e16]/40',
    bgImage: require('../../assets/images/person_bg.png'),
    route: '/(solutions)/person'
  }, */
  {
    id: 'cctv',
    title: 'CCTV\nSurveillance',
    subtitle: 'Real-time video monitoring with AI event detection.',
    color: '#9333ea', // Purple
    borderClass: 'border-[#581c87]',
    bgClass: 'bg-[#3b0764]/40',
    bgImage: require('../../assets/images/cctv_bg.png'),
    route: '/(solutions)/cctv'
  },
  {
    id: 'safety',
    title: 'Safety Detection\nSystem',
    subtitle: 'Detect safety violations and ensure a secure workplace.',
    color: '#dc2626', // Red
    borderClass: 'border-[#7f1d1d]',
    bgClass: 'bg-[#450a0a]/40',
    bgImage: require('../../assets/images/safety_bg.png'),
    route: '/(solutions)/safety'
  },
  {
    id: 'assembly',
    title: 'Assembly\nManagement',
    subtitle: 'Track production, efficiency and assembly line status.',
    color: '#ea580c', // Orange
    borderClass: 'border-[#7c2d12]',
    bgClass: 'bg-[#431407]/40',
    bgImage: require('../../assets/images/assembly_bg.png'),
    route: '/(solutions)/assembly'
  },
  {
    id: 'transport',
    title: 'Transport\nManagement',
    subtitle: 'Monitor vehicles, drivers and trips in real-time.',
    color: '#3b82f6', // Light Blue
    borderClass: 'border-[#1e3a8a]',
    bgClass: 'bg-[#0f172a]/80',
    bgImage: require('../../assets/images/transport_bg.png'),
    route: '/(solutions)/transport'
  },
  /* {
    id: 'timesheet',
    title: 'RIOS AI\nTimesheet',
    subtitle: 'Track work hours and productivity with AI.',
    color: '#0d9488', // Teal
    borderClass: 'border-[#134e4a]',
    bgClass: 'bg-[#042f2e]/40',
    bgImage: require('../../assets/images/timesheet_bg.png'),
    route: '/(solutions)/timesheet'
  }, */
  {
    id: 'visitor',
    title: 'Visitor\nManagement',
    subtitle: 'Manage visitors, appointments and access control.',
    color: '#c026d3', // Magenta
    borderClass: 'border-[#701a75]',
    bgClass: 'bg-[#4a044e]/40',
    bgImage: require('../../assets/images/vistitor_bg.png'),
    route: '/(solutions)/visitor'
  },
];

export default function SolutionsScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-[#020617]">
      {/* Header section */}
      <View className="px-5 pt-10 pb-4">
        <Text className="text-white text-[28px] font-bold tracking-tight">Solutions</Text>
        <Text className="text-[#94a3b8] text-sm mt-1">One Platform. All Intelligent Operations.</Text>
      </View>

      {/* Grid of Cards */}
      <ScrollView 
        className="flex-1 px-5"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        <View className="flex-row flex-wrap justify-between">
          {solutionsData.map((item) => {
            return (
              <Pressable 
                key={item.id} 
                className={`w-[48.5%] border ${item.borderClass} ${item.bgClass} rounded-2xl p-4 mb-4 overflow-hidden min-h-[185px] flex-col justify-between`}
                onPress={() => router.push(item.route)}
              >
                {/* Background Large Image */}
                <View className="absolute -right-2 top-0 bottom-0 w-[130px] items-end justify-center pointer-events-none">
                  <Image 
                    source={item.bgImage} 
                    style={{ width: '100%', height: '85%', resizeMode: 'contain', opacity: 0.85 }}
                  />
                </View>

                {/* Top Content */}
                <View className="flex-1 mb-2">
                  <Text className="text-white font-bold text-base leading-tight mb-2" numberOfLines={2}>{item.title}</Text>
                  
                  <View className="flex-row items-center bg-[#1e293b]/70 self-start px-2.5 py-0.5 rounded-full mb-2.5 border border-white/10">
                    <View className="w-1.5 h-1.5 rounded-full mr-1.5" style={{ backgroundColor: item.color }} />
                    <Text className="text-[#cbd5e1] text-[10px] font-bold">Live</Text>
                  </View>
                  
                  <Text className="text-[#94a3b8] text-xs leading-4 pr-1" numberOfLines={3}>{item.subtitle}</Text>
                </View>

                {/* Footer Arrow */}
                <View className="flex-row justify-end mt-auto">
                  <View className="w-8 h-8 rounded-full items-center justify-center border border-white/10" style={{ backgroundColor: item.color }}>
                    <ArrowRight size={15} color="#ffffff" />
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
