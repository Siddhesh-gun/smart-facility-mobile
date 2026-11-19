import { useRouter } from 'expo-router';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  ChevronLeft,
  Clock,
  RotateCw, Settings,
  TrendingUp,
  Users
} from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { API_URLS, BASE_SERVER_URL } from '../../utils/config';

export default function PersonScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [capacity, setCapacity] = useState(150);
  const [currentTime, setCurrentTime] = useState('');
  const [currentDate, setCurrentDate] = useState('');

  const [personData, setPersonData] = useState({
    inside: 0,
    totalIn: 0,
    totalOut: 0,
    inFrame: 0,
    outFrame: 0
  });

  // Live Clock & Date
  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();

      // Format Date: 30 Jul 2026
      const day = now.getDate();
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const month = monthNames[now.getMonth()];
      const year = now.getFullYear();
      setCurrentDate(`${day} ${month} ${year}`);

      // Format Time: 06:11:36 PM
      let hours = now.getHours();
      let minutes = String(now.getMinutes()).padStart(2, '0');
      let seconds = String(now.getSeconds()).padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12;
      const formattedHours = String(hours).padStart(2, '0');
      setCurrentTime(`${formattedHours}:${minutes}:${seconds} ${ampm}`);
    };

    updateDateTime();
    const interval = setInterval(updateDateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch live Head Count API data
  const [refreshing, setRefreshing] = useState(false);

  const fetchPersonData = useCallback(async () => {
    try {
      const fetchWithTimeout = async (url, timeoutMs = 3500) => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
          const res = await fetch(url, { signal: controller.signal });
          clearTimeout(timer);
          return res;
        } catch (e) {
          clearTimeout(timer);
          return null;
        }
      };

      const todayDate = new Date().toISOString().split('T')[0];
      const attendanceBase = API_URLS?.ATTENDANCE || 'http://110.227.253.23:8602';
      const empBase = `${BASE_SERVER_URL || 'http://110.227.253.23'}:8710`;
      const res = await fetchWithTimeout(`${attendanceBase}/api/v1/labour/daily?from=${todayDate}`)
        || await fetchWithTimeout(`${empBase}/api/v1/dashboard`);

      if (res && res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          const inside = json.data.present || json.data.total_present || json.data.inside || 0;
          const totalIn = json.data.totalIn || json.data.total_in || inside;
          const totalOut = json.data.totalOut || json.data.total_out || json.data.absent || 0;
          setPersonData({
            inside,
            totalIn,
            totalOut,
            inFrame: json.data.inFrame || 0,
            outFrame: json.data.outFrame || 0
          });
        }
      }
    } catch (err) {
      console.log("Failed to fetch Head Count data:", err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPersonData();
  }, [fetchPersonData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchPersonData();
    setRefreshing(false);
  }, [fetchPersonData]);

  return (
    <View className="flex-1 bg-[#090d16]">

      {/* Top Main Navigation Header matching screenshot */}
      <View className="pt-12 pb-4 px-4 bg-[#060911] border-b border-slate-800/80">
        <View className="flex-row items-center justify-between flex-wrap gap-2">
          {/* Title & Subtitle */}
          <View className="flex-row items-center flex-1 min-w-[200px]">
            <Pressable
              onPress={() => router.back()}
              className="w-10 h-10 rounded-xl bg-slate-800/60 items-center justify-center mr-3 border border-slate-700/50"
              hitSlop={8}
            >
              <ChevronLeft size={20} color="#e2e8f0" />
            </Pressable>

            <View className="w-10 h-10 rounded-xl border border-indigo-500/40 bg-indigo-950/40 items-center justify-center mr-3">
              <Users size={20} color="#818cf8" />
            </View>

            <View className="flex-1">
              <Text className="text-white font-bold text-xl tracking-tight" numberOfLines={1}>Head Count</Text>
              <Text className="text-slate-400 text-xs mt-0.5" numberOfLines={1}>
                RIOS SafeFactory • Live Gate Occupancy Tracking
              </Text>
            </View>
          </View>

          {/* Right Header Action Pills */}
          <View className="flex-row items-center gap-2">
            <Pressable className="flex-row items-center px-3 py-2 rounded-xl bg-slate-800/60 border border-slate-700/50">
              <RotateCw size={14} color="#e2e8f0" className="mr-1.5" />
              <Text className="text-slate-200 text-xs font-semibold">Sync</Text>
            </Pressable>

            <Pressable className="w-9 h-9 rounded-xl bg-slate-800/60 border border-slate-700/50 items-center justify-center">
              <Settings size={16} color="#e2e8f0" />
            </Pressable>

            {/* Date Pill */}
            <View className="flex-row items-center px-3 py-2 rounded-xl bg-slate-900 border border-slate-800">
              <Calendar size={14} color="#818cf8" className="mr-2" />
              <Text className="text-white text-xs font-medium">{currentDate || '30 Jul 2026'}</Text>
            </View>

            {/* Time Pill */}
            <View className="flex-row items-center px-3 py-2 rounded-xl bg-slate-900 border border-slate-800">
              <Clock size={14} color="#818cf8" className="mr-2" />
              <Text className="text-white text-xs font-bold font-mono">{currentTime || '06:11:36 PM'}</Text>
            </View>
          </View>
        </View>
      </View>

      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingBottom: 40, paddingTop: 16 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#818cf8"
            colors={['#818cf8']}
            progressBackgroundColor="#1e293b"
          />
        }
      >
        {/* 3 Main Display Columns / Cards */}
        <View className="flex-col lg:flex-row gap-4">

          {/* ─────────────────── CARD 1: CAMERA - IN ─────────────────── */}
          <View className="flex-1 bg-slate-900/60 rounded-2xl border border-slate-800/80 p-4 mb-4 lg:mb-0">
            {/* Camera IN Header */}
            <View className="flex-row justify-between items-start mb-3">
              <View className="flex-1 mr-2">
                <Text className="text-emerald-400 font-bold text-base">Camera - IN</Text>
                <Text className="text-slate-500 text-[10px] font-mono mt-0.5" numberOfLines={1}>
                  rtsp://admin:Admin123@110.227.253.23:554
                </Text>
              </View>
              <View className="px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40 flex-row items-center">
                <View className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5" />
                <Text className="text-emerald-400 text-[10px] font-bold">Disconnected</Text>
              </View>
            </View>

            {/* Video Player Stream Box with Reticle Corner Trims */}
            <View className="relative bg-black rounded-xl h-[220px] justify-center items-center overflow-hidden border border-slate-800/60 mb-4">
              {/* Corner reticle trims */}
              <View className="absolute top-2 left-2 w-3.5 h-3.5 border-t-2 border-l-2 border-emerald-500" />
              <View className="absolute top-2 right-2 w-3.5 h-3.5 border-t-2 border-r-2 border-emerald-500" />
              <View className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b-2 border-l-2 border-emerald-500" />
              <View className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b-2 border-r-2 border-emerald-500" />

              {/* Top-left in frame badge */}
              <View className="absolute top-3 left-3 bg-black/80 border border-slate-800 px-2 py-1 rounded flex-row items-center z-10">
                <View className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5" />
                <Text className="text-white text-[10px] font-bold tracking-wider">IN FRAME: {personData.inFrame}</Text>
              </View>

              {/* Connecting Stream Center Content */}
              <View className="items-center">
                <RotateCw size={24} color="#10b981" className="mb-2" />
                <Text className="text-slate-400 text-xs font-medium">Connecting stream...</Text>
              </View>
            </View>

            {/* Entries Today Metric Box */}
            <View className="bg-slate-950/80 rounded-xl p-3 flex-row items-center border border-slate-800/60">
              <View className="w-10 h-10 rounded-xl bg-emerald-950/60 border border-emerald-500/30 items-center justify-center mr-3">
                <ArrowUp size={20} color="#10b981" />
              </View>
              <View className="flex-1">
                <Text className="text-slate-400 text-xs font-semibold">Entries Today</Text>
                <Text className="text-emerald-400 font-black text-2xl mt-0.5">{personData.totalIn}</Text>
              </View>
            </View>
          </View>


          {/* ─────────────────── CARD 2: CAMERA - OUT ─────────────────── */}
          <View className="flex-1 bg-slate-900/60 rounded-2xl border border-slate-800/80 p-4 mb-4 lg:mb-0">
            {/* Camera OUT Header */}
            <View className="flex-row justify-between items-start mb-3">
              <View className="flex-1 mr-2">
                <Text className="text-rose-500 font-bold text-base">Camera - OUT</Text>
                <Text className="text-slate-500 text-[10px] font-mono mt-0.5" numberOfLines={1}>
                  rtsp://admin:Admin123@110.227.253.23:554
                </Text>
              </View>
              <View className="px-2.5 py-1 rounded-full bg-rose-950/60 border border-rose-500/40 flex-row items-center">
                <View className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5" />
                <Text className="text-rose-400 text-[10px] font-bold">Disconnected</Text>
              </View>
            </View>

            {/* Video Player Stream Box with Reticle Corner Trims */}
            <View className="relative bg-black rounded-xl h-[220px] justify-center items-center overflow-hidden border border-slate-800/60 mb-4">
              {/* Corner reticle trims */}
              <View className="absolute top-2 left-2 w-3.5 h-3.5 border-t-2 border-l-2 border-rose-500" />
              <View className="absolute top-2 right-2 w-3.5 h-3.5 border-t-2 border-r-2 border-rose-500" />
              <View className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b-2 border-l-2 border-rose-500" />
              <View className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b-2 border-r-2 border-rose-500" />

              {/* Top-left out frame badge */}
              <View className="absolute top-3 left-3 bg-black/80 border border-slate-800 px-2 py-1 rounded flex-row items-center z-10">
                <View className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5" />
                <Text className="text-white text-[10px] font-bold tracking-wider">IN FRAME: {personData.outFrame}</Text>
              </View>

              {/* Connecting Stream Center Content */}
              <View className="items-center">
                <RotateCw size={24} color="#f43f5e" className="mb-2" />
                <Text className="text-slate-400 text-xs font-medium">Connecting stream...</Text>
              </View>
            </View>

            {/* Exits Today Metric Box */}
            <View className="bg-slate-950/80 rounded-xl p-3 flex-row items-center border border-slate-800/60">
              <View className="w-10 h-10 rounded-xl bg-rose-950/60 border border-rose-500/30 items-center justify-center mr-3">
                <ArrowDown size={20} color="#f43f5e" />
              </View>
              <View className="flex-1">
                <Text className="text-slate-400 text-xs font-semibold">Exits Today</Text>
                <Text className="text-rose-500 font-black text-2xl mt-0.5">{personData.totalOut}</Text>
              </View>
            </View>
          </View>


          {/* ─────────────────── CARD 3: HEAD COUNT (PEOPLE INSIDE) ─────────────────── */}
          <View className="flex-1 bg-slate-900/60 rounded-2xl border border-slate-800/80 p-4 justify-between">

            {/* Top Label */}
            <View className="items-center mt-2 mb-4">
              <Text className="text-blue-400 font-bold text-xs uppercase tracking-wider">
                HEAD COUNT (PEOPLE INSIDE)
              </Text>
            </View>

            {/* Main Center Metric Section */}
            <View className="items-center py-6">
              {/* User Group Icon Circle */}
              <View className="w-16 h-16 rounded-full bg-blue-950/80 border border-blue-500/30 items-center justify-center mb-4 shadow-lg shadow-blue-950">
                <Users size={28} color="#60a5fa" />
              </View>

              {/* Big Blue Metric Number */}
              <Text className="text-blue-500 font-black text-6xl tracking-tight">
                {loading ? <ActivityIndicator size="large" color="#3b82f6" /> : personData.inside}
              </Text>

              {/* Subtitle */}
              <Text className="text-slate-200 font-bold text-sm mt-2">
                People Inside
              </Text>
            </View>

            {/* Footer Capacity Metric Box */}
            <View className="bg-slate-950/80 rounded-xl p-3.5 flex-row items-center justify-between border border-slate-800/60">
              <View className="flex-row items-center">
                <View className="w-10 h-10 rounded-xl bg-blue-950/60 border border-blue-500/30 items-center justify-center mr-3">
                  <TrendingUp size={20} color="#60a5fa" />
                </View>
                <View>
                  <Text className="text-slate-400 text-xs font-semibold">Capacity</Text>
                  <Text className="text-white font-black text-xl mt-0.5">{capacity}</Text>
                </View>
              </View>

              {/* Capacity Control Buttons */}
              <View className="flex-row items-center gap-2">
                <Pressable
                  onPress={() => setCapacity(prev => Math.max(10, prev - 10))}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700/60 active:bg-slate-800"
                >
                  <Text className="text-slate-300 font-bold text-xs">-10</Text>
                </Pressable>

                <Pressable
                  onPress={() => setCapacity(prev => prev + 10)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700/60 active:bg-slate-800"
                >
                  <Text className="text-blue-400 font-bold text-xs">+10</Text>
                </Pressable>
              </View>
            </View>

          </View>

        </View>
      </ScrollView>
    </View>
  );
}
