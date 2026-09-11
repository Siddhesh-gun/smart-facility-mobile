import { useRouter } from 'expo-router';
import { Activity, ChevronLeft, MapPin, User } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { CircularProgress } from '../../components/CircularProgress';

export default function AssemblyScreen() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [assemblyPoints, setAssemblyPoints] = useState([
    { id: 1, name: "Lobby Entrance Camera", count: 1, color: "#3b82f6" },
    { id: 2, name: "Lobby Entrance Camera", count: 0, color: "#10b981" },
    { id: 3, name: "Parking Area Camera", count: 0, color: "#f59e0b" },
    { id: 4, name: "Backyard Parking Camera", count: 0, color: "#a855f7" }
  ]);
  const [recentActivities, setRecentActivities] = useState([
    { id: 1, name: "Nilesh Jare (#61)", checkinTime: "04:43 PM", pointName: "Lobby Entrance Camera" }
  ]);

  useEffect(() => {
    const fetchAssemblyData = async () => {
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

        // Live API endpoints
        const statsRes = await fetchWithTimeout('http://110.227.253.23:8709/api/v1/assembly-dashboard/dashboard-data')
          || await fetchWithTimeout('http://110.227.253.23:8708/api/v1/assembly-dashboard/dashboard-data');

        const activityRes = await fetchWithTimeout(`http://110.227.253.23:8709/api/v1/report-assembly/report-data?startDate=${todayStr}&endDate=${todayStr}`)
          || await fetchWithTimeout(`http://110.227.253.23:8708/api/v1/report-assembly/report-data?startDate=${todayStr}&endDate=${todayStr}`);

        // 1. Process Stats
        if (statsRes && statsRes.ok) {
          const result = await statsRes.json();
          if (result.success && result.data) {
            const colors = ["#3b82f6", "#10b981", "#f59e0b", "#a855f7", "#ec4899", "#06b6d4"];
            let parsedPoints = [];

            if (Array.isArray(result.data.enhancedStats)) {
              parsedPoints = result.data.enhancedStats.map((stat, idx) => ({
                id: idx + 1,
                name: stat.title || `Assembly Point ${idx + 1}`,
                count: parseInt(stat.value, 10) || 0,
                color: colors[idx % colors.length]
              }));
            } else if (Array.isArray(result.data)) {
              parsedPoints = result.data.map((item, idx) => ({
                id: idx + 1,
                name: item.line_name || item.camera_name || item.name || `Point ${idx + 1}`,
                count: parseInt(item.actual_production || item.count || item.actual || 0, 10) || 0,
                color: colors[idx % colors.length]
              }));
            }

            if (parsedPoints.length > 0) {
              setAssemblyPoints(parsedPoints);
            }
          }
        }

        // 2. Process Recent Activity
        if (activityRes && activityRes.ok) {
          const result = await activityRes.json();
          if (result.success && result.data && Array.isArray(result.data.tableData)) {
            const mappedRecords = result.data.tableData.slice(0, 5).map((record, idx) => {
              let checkinTime = record.entry || "Just now";
              if (record.entry && record.entry !== "-") {
                const cleanStr = record.entry.replace(/,/g, "").replace("T", " ").split(".")[0];
                const parts = cleanStr.trim().split(/\s+/);
                if (parts.length >= 2) {
                  const timePart = parts[1];
                  const ampmPart = parts[2] ? ` ${parts[2]}` : "";
                  checkinTime = `${timePart}${ampmPart}`;
                }
              }
              return {
                id: record.id || idx + 1,
                name: record.name ? `${record.name} (${record.labour_code || record.id || ''})` : `Person #${idx + 1}`,
                checkinTime: checkinTime,
                pointName: record.assembly_point || record.location || "Lobby Entrance Camera"
              };
            });
            if (mappedRecords.length > 0) {
              setRecentActivities(mappedRecords);
            }
          }
        }

      } catch (err) {
        console.log("Assembly data fetch handled:", err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAssemblyData();
    const interval = setInterval(fetchAssemblyData, 10000);
    return () => clearInterval(interval);
  }, []);

  const totalAssembled = assemblyPoints.reduce((sum, item) => sum + item.count, 0);

  return (
    <View className="flex-1 bg-[#0b1120]">
      {/* Header matching screenshot */}
      <View className="flex-row items-center justify-between px-4 pt-12 pb-4 bg-[#070d19] border-b border-slate-800/80">
        <View className="flex-row items-center flex-1 mr-2">
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 rounded-xl bg-slate-800/60 items-center justify-center mr-3 border border-slate-700/50"
            hitSlop={8}
          >
            <ChevronLeft size={20} color="#e2e8f0" />
          </Pressable>
          <View className="flex-row items-center flex-1">
            <View className="w-8 h-8 rounded-lg border border-teal-500/40 bg-teal-950/40 items-center justify-center mr-2.5">
              <MapPin size={16} color="#14b8a6" />
            </View>
            <Text className="text-white font-bold text-lg tracking-tight shrink" numberOfLines={1}>
              Assembly Management
            </Text>
          </View>
        </View>

        {/* Top Right LIVE Pill Badge */}
        <View className="px-3 py-1.5 rounded-full border border-teal-500/40 bg-teal-950/40 flex-row items-center">
          <View className="w-2 h-2 rounded-full bg-teal-400 mr-2" />
          <Text className="text-teal-400 text-xs font-bold uppercase tracking-wider">LIVE: {totalAssembled}</Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingBottom: 40, paddingTop: 16 }} showsVerticalScrollIndicator={false}>

        {/* Hero Gauge Dial Card */}
        <View className="bg-slate-900/60 rounded-2xl border border-slate-800/60 p-4 mb-6">
          <View className="flex-row flex-wrap items-center">
            {/* Circular Gauge Dial */}
            <View className="w-full sm:w-[42%] items-center justify-center py-2 mb-3 sm:mb-0">
              {loading ? (
                <ActivityIndicator size="large" color="#14b8a6" />
              ) : (
                <CircularProgress size={100} progress={totalAssembled > 0 ? 0.75 : 0} strokeWidth={8} color="#14b8a6" trackColor="#1e293b">
                  <View className="items-center">
                    <Text className="text-white font-black text-2xl">{totalAssembled}</Text>
                    <Text className="text-slate-400 text-[9px] font-bold uppercase tracking-wider mt-0.5">ASSEMBLED</Text>
                  </View>
                </CircularProgress>
              )}
            </View>

            {/* Assembly Point Counts List */}
            <View className="w-full sm:w-[58%] pl-0 sm:pl-2">
              {loading ? (
                <ActivityIndicator size="small" color="#14b8a6" />
              ) : assemblyPoints.length > 0 ? (
                assemblyPoints.map((item, idx) => (
                  <View key={idx} className="flex-row justify-between items-center mb-3 last:mb-0">
                    <View className="flex-row items-center flex-1 pr-2">
                      <View className="w-2.5 h-2.5 rounded-full mr-2.5 shrink-0" style={{ backgroundColor: item.color }} />
                      <Text className="text-slate-200 text-xs font-semibold shrink" numberOfLines={1}>{item.name}</Text>
                    </View>
                    <Text className="text-sm font-black" style={{ color: item.color }}>{item.count}</Text>
                  </View>
                ))
              ) : (
                <Text className="text-slate-500 text-xs py-2">No locations recorded.</Text>
              )}
            </View>
          </View>
        </View>

        {/* RECENT ACTIVITY Section */}
        <Text className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3">RECENT ACTIVITY</Text>

        <View className="mb-4">
          {loading ? (
            <ActivityIndicator size="large" color="#3b82f6" className="mt-4" />
          ) : recentActivities.length > 0 ? (
            recentActivities.map((act, idx) => (
              <View key={idx} className="bg-slate-900/60 rounded-2xl border border-slate-800/60 p-4 mb-3 flex-row items-center justify-between">
                <View className="flex-row items-center flex-1 mr-2">
                  <View className="w-10 h-10 rounded-xl border border-blue-500/30 bg-blue-950/40 items-center justify-center mr-3">
                    <User size={18} color="#60a5fa" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-white font-bold text-sm" numberOfLines={1}>
                      {act.name} assembled...
                    </Text>
                    <Text className="text-slate-400 text-xs mt-0.5">{act.checkinTime}</Text>
                  </View>
                </View>
                <View className="px-3 py-1.5 rounded-full border border-blue-500/30 bg-blue-950/40">
                  <Text className="text-blue-400 text-xs font-semibold" numberOfLines={1}>{act.pointName}</Text>
                </View>
              </View>
            ))
          ) : (
            <View className="bg-slate-900/60 rounded-2xl border border-slate-800/60 p-6 items-center justify-center">
              <Activity size={24} color="#475569" className="mb-2" />
              <Text className="text-slate-500 text-xs font-medium text-center">No recent assembly activity recorded today.</Text>
            </View>
          )}
        </View>

      </ScrollView>
    </View>
  );
}
