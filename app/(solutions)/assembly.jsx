import { useRouter } from 'expo-router';
import { Activity, ChevronLeft, User } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { Dimensions, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { API_URLS } from '../../utils/config';

const { width } = Dimensions.get('window');

export default function AssemblyScreen() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [dashboardData, setDashboardData] = useState({
    totalLabour: 0,
    missingLabour: 0,
    enhancedStats: [],
    pointOccupancy: []
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  // Time updater
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  };

  const fetchAssemblyData = useCallback(async () => {
    try {
      const today = new Date();
      const y = today.getFullYear();
      const m = String(today.getMonth() + 1).padStart(2, '0');
      const d = String(today.getDate()).padStart(2, '0');
      const todayStr = `${y}-${m}-${d}`;

      const fetchWithTimeout = async (url, timeoutMs = 4000) => {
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

      const assemblyBase = API_URLS?.ASSEMBLY || 'http://110.227.253.23:8708';

      // Real-time Dashboard API
      const statsRes = await fetchWithTimeout(`${assemblyBase}/api/v1/assembly-dashboard/dashboard-data`);

      const activityRes = await fetchWithTimeout(`${assemblyBase}/api/v1/report-assembly/report-data?startDate=${todayStr}&endDate=${todayStr}`);

      // 1. Process Stats
      if (statsRes && statsRes.ok) {
        const result = await statsRes.json();
        if (result.success && result.data) {
          setDashboardData(result.data);
        }
      }

      // 2. Process Recent Activity
      if (activityRes && activityRes.ok) {
        const result = await activityRes.json();
        if (result.success && result.data && Array.isArray(result.data.tableData)) {
          setRecentActivities(result.data.tableData.slice(0, 10));
        }
      }
    } catch (err) {
      console.log("Assembly data fetch handled:", err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssemblyData();
    // Poll for real-time updates every 5 seconds
    const interval = setInterval(fetchAssemblyData, 5000);
    return () => clearInterval(interval);
  }, [fetchAssemblyData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchAssemblyData();
    setRefreshing(false);
  }, [fetchAssemblyData]);

  const totalPresent = dashboardData.totalLabour - dashboardData.missingLabour;
  const isDark = true;

  // Filter out the 'Missing' and 'Total' from enhanced stats to get points
  const pointsOnly = dashboardData.enhancedStats?.filter(s => s.title.includes('Point')) || [];

  const defaultPoints = [
    { title: "Point 1", value: "0", sub: "Main Gate" },
    { title: "Point 2", value: "0", sub: "Production" },
    { title: "Point 3", value: "0", sub: "Parking" },
    { title: "Point 4", value: "0", sub: "Assembly Hall" }
  ];

  const displayPoints = defaultPoints.map(dp => {
    const found = pointsOnly.find(p => p.title === dp.title);
    return found ? found : dp;
  });

  return (
    <View className="flex-1 bg-[#0b1120]">
      {/* Premium Header */}
      <View className="flex-row items-center justify-between px-4 pt-12 pb-4 bg-[#0f172a] border-b border-slate-800">
        <View className="flex-row items-center">
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full bg-slate-800/80 items-center justify-center mr-3 border border-slate-700/50"







            hitSlop={8}
          >
            <ChevronLeft size={22} color="#e2e8f0" />
          </Pressable>
          <View>
            <View className="flex-row items-center">
              <Activity size={20} color="#eab308" className="mr-2" />
              <Text className="text-white font-bold text-xl tracking-tight">Assembly Dashboard</Text>
            </View>
            <Text className="text-slate-400 text-xs font-medium mt-1">Real-time tracking & analytics system</Text>
          </View>
        </View>


      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 40, paddingTop: 16 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#eab308" />
        }
      >
        {/* Stat Cards Grid */}
        <View className="flex-row flex-wrap justify-between px-4 pb-4">
          {/* Total Present Card */}
          <View className="w-[48%] min-h-[190px] justify-between bg-[#1e1b4b]/30 rounded-2xl border border-indigo-900/50 p-5 mb-5">
            <View>
              <View className="flex-row justify-between items-start mb-4">
                <View className="w-10 h-10 rounded-xl bg-indigo-900/40 items-center justify-center border border-indigo-700/30">
                  <User size={20} color="#818cf8" />
                </View>
                <View className="items-end">
                  <Text className="text-white font-black text-3xl">{totalPresent}<Text className="text-slate-500 text-base">/{dashboardData.totalLabour || 0}</Text></Text>
                </View>
              </View>
              <Text className="text-slate-200 font-bold text-sm mb-3">Total Present</Text>
            </View>

            <View className="border-t border-indigo-900/40 pt-3">
              <View className="flex-row justify-between items-center mb-1.5"><Text className="text-green-500 text-[11px] font-bold">Known (Today)</Text><Text className="text-green-500 text-[11px] font-bold">{totalPresent}</Text></View>
              <View className="flex-row justify-between items-center mb-1.5"><Text className="text-green-500 text-[11px] font-bold">Known (Live)</Text><Text className="text-green-500 text-[11px] font-bold">{totalPresent}</Text></View>
              <View className="flex-row justify-between items-center"><Text className="text-red-500 text-[11px] font-bold">Unknown (Live)</Text><Text className="text-red-500 text-[11px] font-bold">0</Text></View>
            </View>
          </View>

          {/* Dynamic Point Cards */}
          {displayPoints.map((point, index) => (
            <View key={index} className="w-[48%] min-h-[190px] justify-between bg-[#064e3b]/20 rounded-2xl border border-emerald-900/40 p-5 mb-5">
              <View>
                <View className="flex-row justify-between items-start mb-4">
                  <View className="w-10 h-10 rounded-xl bg-emerald-900/40 items-center justify-center border border-emerald-700/30">
                    <User size={20} color="#34d399" />
                  </View>
                  <View className="items-end">
                    <Text className="text-emerald-400 font-black text-3xl">{point.value}<Text className="text-emerald-900 text-base">/0</Text></Text>
                  </View>
                </View>
                <Text className="text-slate-200 font-bold text-sm mb-3">{point.title}</Text>
              </View>

              <View className="border-t border-emerald-900/40 pt-3">
                <View className="flex-row justify-between items-center mb-1.5"><Text className="text-emerald-500 text-[11px] font-bold">Known (Today)</Text><Text className="text-emerald-500 text-[11px] font-bold">{point.value}</Text></View>
                <View className="flex-row justify-between items-center mb-1.5"><Text className="text-emerald-500 text-[11px] font-bold">Known (Live)</Text><Text className="text-emerald-500 text-[11px] font-bold">0</Text></View>
                <View className="flex-row justify-between items-center mb-1.5"><Text className="text-red-500 text-[11px] font-bold">Unknown (Live)</Text><Text className="text-red-500 text-[11px] font-bold">0</Text></View>
                <Text className="text-slate-400 text-[9px] mt-1 uppercase" numberOfLines={1}>{point.sub}</Text>
              </View>
            </View>
          ))}

          {/* Missing Card */}
          <View className="w-[48%] min-h-[190px] justify-between bg-[#4c0519]/30 rounded-2xl border border-rose-900/40 p-5 mb-5">
            <View>
              <View className="flex-row justify-between items-start mb-4">
                <View className="w-10 h-10 rounded-xl bg-rose-900/40 items-center justify-center border border-rose-700/30">
                  <User size={20} color="#fb7185" />
                </View>
                <View className="items-end">
                  <Text className="text-rose-500 font-black text-3xl">{dashboardData.missingLabour}</Text>
                </View>
              </View>
              <Text className="text-slate-200 font-bold text-sm mb-3">Missing</Text>
            </View>

            <View className="border-t border-rose-900/40 pt-3">
              <Text className="text-slate-400 text-[11px] font-bold">Unmarked / Outside Points</Text>
            </View>
          </View>
        </View>



      </ScrollView>
    </View>
  );
}

