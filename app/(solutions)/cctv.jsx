import { useRouter } from 'expo-router';
import { Camera, ChevronLeft, Eye, ShieldAlert, Wifi, WifiOff } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { CircularProgress } from '../../components/CircularProgress';

// Helper function to format time
const formatTime = (dateString) => {
  if (!dateString) return "Just now";
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
};

export default function CCTVScreen() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [cameraData, setCameraData] = useState({ total: 0, online: 0, offline: 0 });
  const [alertsToday, setAlertsToday] = useState(0);
  const [recentAlerts, setRecentAlerts] = useState([]);
  const [distribution, setDistribution] = useState([]);
  const [totalAlertsCount, setTotalAlertsCount] = useState(0);

  useEffect(() => {
    const fetchCCTVData = async () => {
      try {
        const [camRes, alertsRes] = await Promise.all([
          fetch('http://110.227.253.23:8702/api/v1/cameraRouter/get-cameras?userid=1&premiseid=3'),
          fetch('http://110.227.253.23:8702/api/v1/cameraRouter/alert-evidence?userid=1&premiseid=3')
        ]);

        let total = 0;
        let online = 0;
        let offline = 0;
        let alertsTodayCount = 0;
        let rAlerts = [];
        let distData = [];
        let totalCount = 0;

        // 1. Process Cameras (Matches web Admindashboard get-cameras logic)
        if (camRes.ok) {
          const camJson = await camRes.json();
          if (camJson.success && Array.isArray(camJson.data)) {
            const groupedCameras = camJson.data.reduce((acc, camera) => {
              if (!acc[camera.camera_id]) {
                acc[camera.camera_id] = {
                  camera_id: camera.camera_id,
                  camera_name: camera.camera_name,
                  camera_status: camera.camera_status ?? true,
                  on_off_status: camera.on_off_status ?? 1
                };
              }
              return acc;
            }, {});

            const camsList = Object.values(groupedCameras);
            total = camsList.length;
            online = camsList.filter(cam => cam.camera_status === true || cam.on_off_status === 1).length;
            offline = total - online;
          }
        }

        // 2. Process Alerts & Evidence (Matches web Admindashboard alert-evidence logic)
        if (alertsRes.ok) {
          const alertsJson = await alertsRes.json();
          if (alertsJson.success && Array.isArray(alertsJson.data)) {
            const alerts = alertsJson.data;
            totalCount = alerts.length;

            const today = new Date().toDateString();
            alertsTodayCount = alerts.filter(a => {
              const alertDate = a.createdat || a.created_at || a.datetime;
              return alertDate && new Date(alertDate).toDateString() === today;
            }).length;

            rAlerts = alerts.slice(0, 5).map(alert => ({
              title: `${alert.feature_name || 'Security Alert'} detected on ${alert.camera_name || 'Camera'}`,
              time: formatTime(alert.createdat || alert.created_at || alert.datetime),
              feature_name: alert.feature_name || "Security Alert"
            }));

            // Group event distribution (Preserving ALL alert category names)
            const distributionMap = {};
            alerts.forEach(alert => {
              const category = alert.feature_name || "Other";
              if (!distributionMap[category]) {
                let color = '#3b82f6';
                const catLower = category.toLowerCase();
                if (catLower.includes('fire')) color = '#ef4444';
                else if (catLower.includes('unauthorized') || catLower.includes('access') || catLower.includes('unauth')) color = '#f59e0b';
                else if (catLower.includes('weapon')) color = '#dc2626';
                else if (catLower.includes('crowd')) color = '#8b5cf6';
                else if (catLower.includes('help')) color = '#06b6d4';
                else if (catLower.includes('other')) color = '#64748b';

                distributionMap[category] = { name: category, value: 0, color };
              }
              distributionMap[category].value += 1;
            });

            distData = Object.values(distributionMap).sort((a, b) => b.value - a.value);
          }
        }

        setCameraData({ total, online, offline });
        setAlertsToday(alertsTodayCount);
        setRecentAlerts(rAlerts);
        setDistribution(distData);
        setTotalAlertsCount(totalCount);

      } catch (err) {
        console.error("Failed to fetch CCTV data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCCTVData();
  }, []);

  return (
    <View className="flex-1 bg-[#0b1120]">
      {/* Header */}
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
            <View className="w-8 h-8 rounded-lg border border-purple-500/40 bg-purple-950/40 items-center justify-center mr-2.5">
              <Camera size={15} color="#c084fc" />
            </View>
            <Text className="text-white font-bold text-lg tracking-tight shrink" numberOfLines={1}>
              CCTV Surveillance
            </Text>
          </View>
        </View>
        <View className="px-3 py-1 rounded-full border border-rose-500/40 bg-rose-950/40">
          <Text className="text-rose-400 text-xs font-semibold">{alertsToday} Today</Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingBottom: 40, paddingTop: 16 }} showsVerticalScrollIndicator={false}>

        {/* KPI Row (Online, Offline, Total) */}
        <View className="flex-row gap-2.5 mb-6">
          <View className="flex-1 bg-slate-900/60 rounded-2xl border border-slate-800/60 p-3.5">
            <View className="flex-row items-center justify-between mb-1.5">
              <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-wider" numberOfLines={1}>Online</Text>
              <Wifi size={13} color="#10b981" />
            </View>
            {loading ? <ActivityIndicator size="small" color="#10b981" className="mt-1 items-start" /> : (
              <Text className="text-emerald-400 font-black text-2xl">{cameraData.online}</Text>
            )}
          </View>

          <View className="flex-1 bg-slate-900/60 rounded-2xl border border-slate-800/60 p-3.5">
            <View className="flex-row items-center justify-between mb-1.5">
              <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-wider" numberOfLines={1}>Offline</Text>
              <WifiOff size={13} color="#f43f5e" />
            </View>
            {loading ? <ActivityIndicator size="small" color="#f43f5e" className="mt-1 items-start" /> : (
              <Text className="text-rose-400 font-black text-2xl">{cameraData.offline}</Text>
            )}
          </View>

          <View className="flex-1 bg-slate-900/60 rounded-2xl border border-slate-800/60 p-3.5">
            <View className="flex-row items-center justify-between mb-1.5">
              <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-wider" numberOfLines={1}>Total</Text>
              <Camera size={13} color="#fbbf24" />
            </View>
            {loading ? <ActivityIndicator size="small" color="#fbbf24" className="mt-1 items-start" /> : (
              <Text className="text-amber-400 font-black text-2xl">{cameraData.total}</Text>
            )}
          </View>
        </View>

        {/* Event Distribution */}
        <Text className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3">Event Distribution</Text>

        <View className="bg-slate-900/60 rounded-2xl border border-slate-800/60 p-4 mb-6">
          <View className="flex-row flex-wrap items-center">
            {/* Dial */}
            <View className="w-full sm:w-[45%] items-center justify-center py-2 mb-3 sm:mb-0">
              {loading ? <ActivityIndicator size="large" color="#3b82f6" /> : (
                <CircularProgress size={95} progress={totalAlertsCount > 0 ? 0.85 : 0} strokeWidth={8} color="#3b82f6" trackColor="#1e293b">
                  <View className="items-center">
                    <Text className="text-white font-black text-xl">{totalAlertsCount}</Text>
                    <Text className="text-slate-400 text-[9px] font-bold uppercase tracking-wider mt-0.5">Events</Text>
                  </View>
                </CircularProgress>
              )}
            </View>

            {/* Distribution List */}
            <View className="w-full sm:w-[55%] pl-0 sm:pl-2">
              {loading ? <ActivityIndicator size="small" color="#3b82f6" /> : distribution.length > 0 ? (
                distribution.map((item, idx) => (
                  <View key={idx} className="flex-row justify-between items-center mb-2.5 last:mb-0">
                    <View className="flex-row items-center flex-1 pr-2">
                      <View className="w-2 h-2 rounded-full mr-2 shrink-0" style={{ backgroundColor: item.color }} />
                      <Text className="text-slate-300 text-xs font-semibold shrink" numberOfLines={1}>{item.name}</Text>
                    </View>
                    <Text className="text-xs font-black" style={{ color: item.color }}>{item.value}</Text>
                  </View>
                ))
              ) : (
                <Text className="text-slate-500 text-xs text-center py-2">No event categories recorded.</Text>
              )}
            </View>
          </View>
        </View>

        {/* Recent Alerts */}
        <Text className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3">Recent Alerts</Text>

        <View className="mb-4">
          {loading ? (
            <ActivityIndicator size="large" color="#ef4444" className="mt-4" />
          ) : recentAlerts.length > 0 ? (
            recentAlerts.map((alert, idx) => {
              const title = alert.title || "Security Alert";
              const isCritical = title.toLowerCase().includes("tamper") || title.toLowerCase().includes("weapon") || title.toLowerCase().includes("unauthorized") || title.toLowerCase().includes("unauth");
              const color = isCritical ? "#f43f5e" : "#60a5fa";
              const borderStyle = isCritical ? "border-rose-500/30 bg-rose-950/30" : "border-blue-500/30 bg-blue-950/30";
              const Icon = isCritical ? ShieldAlert : Eye;
              const statusText = isCritical ? "Critical" : "Info";

              return (
                <View key={idx} className="bg-slate-900/60 rounded-2xl border border-slate-800/60 p-3.5 mb-3 flex-row items-center justify-between">
                  <View className="flex-row items-center flex-1 mr-2">
                    <View className={`w-9 h-9 rounded-xl border items-center justify-center mr-3 ${borderStyle}`}>
                      <Icon size={16} color={color} />
                    </View>
                    <View className="flex-1">
                      <Text className="text-white font-bold text-xs" numberOfLines={1}>{title}</Text>
                      <Text className="text-slate-400 text-[10px] mt-0.5">{alert.time}</Text>
                    </View>
                  </View>
                  <View className={`px-2.5 py-1 rounded-full border ${borderStyle}`}>
                    <Text className="text-[10px] font-bold" style={{ color }}>{statusText}</Text>
                  </View>
                </View>
              );
            })
          ) : (
            <View className="bg-slate-900/60 rounded-2xl border border-slate-800/60 p-6 items-center justify-center">
              <Text className="text-slate-500 text-xs font-medium">No recent alerts found.</Text>
            </View>
          )}
        </View>

      </ScrollView>
    </View>
  );
}
