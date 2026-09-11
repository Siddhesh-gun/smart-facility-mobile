import { useRouter } from 'expo-router';
import { 
  AlertTriangle, Camera, ChevronRight, Flame, HardHat, 
  ShieldAlert, ChevronLeft, ArrowRight, Activity 
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';

const SAFETY_API_URL = "http://110.227.253.23:8707";
const CAMERA_API_URL = "http://110.227.253.23:8702";

export default function SafetyScreen() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [safetyStats, setSafetyStats] = useState({
    totalCameras: 0,
    onlineCameras: 0,
    offlineCameras: 0,
    ppeViolations: 0,
    fireAlertsToday: 0,
    fireAlertsWeek: 0,
    fireAlertsMonth: 0,
    unauthorizedToday: 0,
    unauthorizedWeek: 0,
    unauthorizedMonth: 0
  });

  const [realtimeViolations, setRealtimeViolations] = useState([]);

  useEffect(() => {
    const fetchSafetyData = async () => {
      try {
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

        const [camRes, factsRes, alertsRes] = await Promise.all([
          fetchWithTimeout(`${SAFETY_API_URL}/api/v1/cameraRouter/get-cameras?userid=1&premiseid=1`)
            || fetchWithTimeout(`${CAMERA_API_URL}/api/v1/cameraRouter/get-cameras?userid=1&premiseid=3`),
          fetchWithTimeout(`${SAFETY_API_URL}/api/v1/Dashboards/dashboard-facts?user_id=1`)
            || fetchWithTimeout(`http://110.227.253.23:8703/api/v1/dashboard/dashboard-facts?user_id=1`),
          fetchWithTimeout(`${SAFETY_API_URL}/api/v1/Dashboards/recent-alerts?user_id=1`)
            || fetchWithTimeout(`${CAMERA_API_URL}/api/v1/cameraRouter/alert-evidence?userid=1`)
            || fetchWithTimeout(`http://110.227.253.23:8703/api/v1/instruction/metrics/incidents`)
        ]);

        let totalCameras = 0;
        let onlineCameras = 0;
        let offlineCameras = 0;
        let ppeViolations = 0;
        let fireAlertsToday = 0;
        let fireAlertsWeek = 0;
        let fireAlertsMonth = 0;
        let unauthorizedToday = 0;
        let unauthorizedWeek = 0;
        let unauthorizedMonth = 0;

        // 1. Process Cameras Data
        if (camRes && camRes.ok) {
          const camJson = await camRes.json();
          const camList = camJson.data || camJson;
          if (Array.isArray(camList)) {
            totalCameras = camList.length;
            onlineCameras = camList.filter(c => c.camera_status === true || c.status === 'online').length;
            offlineCameras = totalCameras - onlineCameras;
          }
        }

        // 2. Process Dashboard Facts (from SafetyDetectionDashboard.jsx reference)
        if (factsRes && factsRes.ok) {
          const factsJson = await factsRes.json();
          if (factsJson.success && factsJson.data) {
            const f = factsJson.data;

            // Cameras override if provided by facts
            if (f.cameras) {
              totalCameras = parseInt(f.cameras.value, 10) || totalCameras;
              onlineCameras = parseInt(f.cameras.online_value, 10) || onlineCameras;
              offlineCameras = parseInt(f.cameras.offline_value, 10) || offlineCameras;
            }

            // PPE Violations
            if (f.ppe_violations_today) {
              ppeViolations = parseInt(f.ppe_violations_today.value, 10) || 0;
            }

            // Fire Detection
            if (f.fire_detection) {
              fireAlertsToday = parseInt(f.fire_detection.today_count, 10) || 0;
              fireAlertsWeek = parseInt(f.fire_detection.week_count, 10) || 0;
              fireAlertsMonth = parseInt(f.fire_detection.month_count, 10) || 0;
            }

            // Unauthorized Access Detection
            if (f.unauthorized_access_detection) {
              unauthorizedToday = parseInt(f.unauthorized_access_detection.today_count, 10) || 0;
              unauthorizedWeek = parseInt(f.unauthorized_access_detection.week_count, 10) || 0;
              unauthorizedMonth = parseInt(f.unauthorized_access_detection.month_count, 10) || 0;
            }
          }
        }

        // 3. Process Realtime Violations List (from SafetyDetectionDashboard.jsx reference)
        let mappedAlerts = [];
        if (alertsRes && alertsRes.ok) {
          const alertsJson = await alertsRes.json();
          const alertsList = alertsJson.data || alertsJson;

          if (Array.isArray(alertsList) && alertsList.length > 0) {
            const sortedData = alertsList.sort((a, b) => {
              const dateA = new Date(a.datetime || a.created_at || a.time);
              const dateB = new Date(b.datetime || b.created_at || b.time);
              return dateB - dateA;
            });

            mappedAlerts = sortedData.slice(0, 3).map((item, idx) => {
              const rawTitle = item.feature_name || item.title || item.alert_type || "Worker Compliance Monitoring";
              const titleLower = rawTitle.toLowerCase();
              
              let severity = "Medium";
              let severityColor = "#f59e0b";

              if (titleLower.includes("fire")) {
                severity = "Critical";
                severityColor = "#ef4444";
              } else if (titleLower.includes("unauthorized") || titleLower.includes("access")) {
                severity = "High";
                severityColor = "#f97316";
              }

              let formattedTime = "05:19:52 AM";
              const dateVal = item.datetime || item.created_at || item.time;
              if (dateVal) {
                const dateObj = new Date(dateVal);
                if (!isNaN(dateObj.getTime())) {
                  const dateStr = dateObj.toLocaleDateString('en-US', { day: '2-digit', month: 'short' });
                  const timeStr = dateObj.toLocaleTimeString('en-US', { 
                    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true 
                  });
                  formattedTime = `${dateStr}, ${timeStr}`;
                } else if (typeof dateVal === 'string') {
                  formattedTime = dateVal;
                }
              }

              return {
                id: item.id || item.alert_id || idx + 1,
                title: rawTitle,
                location: item.camera_name || item.location || item.zone || "Waiting Area",
                time: formattedTime,
                severity: severity,
                severityColor: severityColor
              };
            });
          }
        }

        setSafetyStats({
          totalCameras,
          onlineCameras,
          offlineCameras,
          ppeViolations,
          fireAlertsToday,
          fireAlertsWeek,
          fireAlertsMonth,
          unauthorizedToday,
          unauthorizedWeek,
          unauthorizedMonth
        });

        setRealtimeViolations(mappedAlerts);

      } catch (err) {
        console.log("Safety API data fetch handled:", err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSafetyData();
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
            <View className="w-8 h-8 rounded-lg border border-amber-500/40 bg-amber-950/40 items-center justify-center mr-2.5">
              <AlertTriangle size={15} color="#f59e0b" />
            </View>
            <Text className="text-white font-bold text-lg tracking-tight shrink" numberOfLines={1}>
              Safety Detection System
            </Text>
          </View>
        </View>

        <View className="px-3 py-1.5 rounded-full border border-amber-500/30 bg-amber-950/40 flex-row items-center">
          <View className="w-1.5 h-1.5 rounded-full bg-amber-400 mr-1.5" />
          <Text className="text-amber-400 text-xs font-semibold">LIVE</Text>
        </View>
      </View>

      <ScrollView 
        className="flex-1 px-4" 
        contentContainerStyle={{ paddingBottom: 40, paddingTop: 16 }} 
        showsVerticalScrollIndicator={false}
      >
        
        {/* ─────────────────── TOP 4 KPI CARDS (2x2 Mobile Grid) ─────────────────── */}
        <View className="flex-row flex-wrap justify-between gap-y-3 mb-6">

          {/* CARD 1: TOTAL CAMERAS */}
          <View className="w-[48.5%] bg-slate-900/60 rounded-2xl border border-slate-800/80 p-3 justify-between">
            <View>
              <View className="flex-row items-start mb-2">
                <View className="w-8 h-8 rounded-xl bg-cyan-950/60 border border-cyan-500/40 items-center justify-center mr-2 shrink-0">
                  <Camera size={16} color="#06b6d4" />
                </View>
                <View className="flex-1">
                  <Text className="text-slate-400 text-[9px] font-bold uppercase tracking-wider" numberOfLines={1}>CAMERAS</Text>
                  <Text className="text-white font-black text-xl mt-0.5">
                    {loading ? <ActivityIndicator size="small" color="#06b6d4" /> : safetyStats.totalCameras}
                  </Text>
                  <Text className="text-slate-400 text-[10px] mt-0.5" numberOfLines={1}>Active</Text>
                </View>
              </View>
            </View>

            {/* Card Footer Divider & Metrics */}
            <View className="border-t border-slate-800/80 pt-2 flex-row justify-around">
              <View className="items-center">
                <Text className="text-emerald-400 font-bold text-xs">{safetyStats.onlineCameras}</Text>
                <Text className="text-slate-500 text-[9px] font-medium mt-0.5">Online</Text>
              </View>
              <View className="items-center">
                <Text className="text-rose-500 font-bold text-xs">{safetyStats.offlineCameras}</Text>
                <Text className="text-slate-500 text-[9px] font-medium mt-0.5">Offline</Text>
              </View>
            </View>
          </View>


          {/* CARD 2: PPE VIOLATIONS TODAY */}
          <View className="w-[48.5%] bg-slate-900/60 rounded-2xl border border-slate-800/80 p-3 justify-between">
            <View>
              <View className="flex-row items-start mb-2">
                <View className="w-8 h-8 rounded-xl bg-amber-950/60 border border-amber-500/40 items-center justify-center mr-2 shrink-0">
                  <HardHat size={16} color="#f59e0b" />
                </View>
                <View className="flex-1">
                  <Text className="text-slate-400 text-[9px] font-bold uppercase tracking-wider" numberOfLines={1}>PPE VIOLATIONS</Text>
                  <Text className="text-white font-black text-xl mt-0.5">
                    {loading ? <ActivityIndicator size="small" color="#f59e0b" /> : safetyStats.ppeViolations}
                  </Text>
                  <Text className="text-slate-400 text-[10px] mt-0.5" numberOfLines={1}>Today</Text>
                </View>
              </View>
            </View>

            {/* Card Footer Divider & Metrics */}
            <View className="border-t border-slate-800/80 pt-2 flex-row justify-center">
              <View className="items-center">
                <Text className="text-white font-bold text-xs">{safetyStats.ppeViolations}</Text>
                <Text className="text-slate-500 text-[9px] font-medium mt-0.5">Compliance</Text>
              </View>
            </View>
          </View>


          {/* CARD 3: FIRE ALERTS */}
          <View className="w-[48.5%] bg-slate-900/60 rounded-2xl border border-slate-800/80 p-3 justify-between">
            <View>
              <View className="flex-row items-start mb-2">
                <View className="w-8 h-8 rounded-xl bg-rose-950/60 border border-rose-500/40 items-center justify-center mr-2 shrink-0">
                  <Flame size={16} color="#f43f5e" />
                </View>
                <View className="flex-1">
                  <Text className="text-slate-400 text-[9px] font-bold uppercase tracking-wider" numberOfLines={1}>FIRE ALERTS</Text>
                  <Text className="text-white font-black text-xl mt-0.5">
                    {loading ? <ActivityIndicator size="small" color="#f43f5e" /> : safetyStats.fireAlertsToday}
                  </Text>
                  <Text className="text-slate-400 text-[10px] mt-0.5" numberOfLines={1}>Total Alerts</Text>
                </View>
              </View>
            </View>

            {/* Card Footer Divider & Metrics */}
            <View className="border-t border-slate-800/80 pt-2 flex-row justify-around">
              <View className="items-center">
                <Text className="text-rose-500 font-bold text-xs">{safetyStats.fireAlertsToday}</Text>
                <Text className="text-slate-500 text-[9px] font-medium mt-0.5">Today</Text>
              </View>
              <View className="items-center">
                <Text className="text-amber-400 font-bold text-xs">{safetyStats.fireAlertsWeek}</Text>
                <Text className="text-slate-500 text-[9px] font-medium mt-0.5">Week</Text>
              </View>
              <View className="items-center">
                <Text className="text-amber-400 font-bold text-xs">{safetyStats.fireAlertsMonth}</Text>
                <Text className="text-slate-500 text-[9px] font-medium mt-0.5">Month</Text>
              </View>
            </View>
          </View>


          {/* CARD 4: UNAUTHORIZED ACCESS */}
          <View className="w-[48.5%] bg-slate-900/60 rounded-2xl border border-slate-800/80 p-3 justify-between">
            <View>
              <View className="flex-row items-start mb-2">
                <View className="w-8 h-8 rounded-xl bg-amber-950/60 border border-amber-500/40 items-center justify-center mr-2 shrink-0">
                  <ShieldAlert size={16} color="#eab308" />
                </View>
                <View className="flex-1">
                  <Text className="text-slate-400 text-[9px] font-bold uppercase tracking-wider" numberOfLines={1}>UNAUTHORIZED</Text>
                  <Text className="text-white font-black text-xl mt-0.5">
                    {loading ? <ActivityIndicator size="small" color="#eab308" /> : safetyStats.unauthorizedToday}
                  </Text>
                  <Text className="text-slate-400 text-[10px] mt-0.5" numberOfLines={1}>Total Alerts</Text>
                </View>
              </View>
            </View>

            {/* Card Footer Divider & Metrics */}
            <View className="border-t border-slate-800/80 pt-2 flex-row justify-around">
              <View className="items-center">
                <Text className="text-emerald-400 font-bold text-xs">{safetyStats.unauthorizedToday}</Text>
                <Text className="text-slate-500 text-[9px] font-medium mt-0.5">Today</Text>
              </View>
              <View className="items-center">
                <Text className="text-amber-400 font-bold text-xs">{safetyStats.unauthorizedWeek}</Text>
                <Text className="text-slate-500 text-[9px] font-medium mt-0.5">Week</Text>
              </View>
              <View className="items-center">
                <Text className="text-rose-500 font-bold text-xs">{safetyStats.unauthorizedMonth}</Text>
                <Text className="text-slate-500 text-[9px] font-medium mt-0.5">Month</Text>
              </View>
            </View>
          </View>

        </View>


        {/* ─────────────────── REAL-TIME VIOLATIONS CARD SECTION ─────────────────── */}
        <View className="bg-slate-900/60 rounded-2xl border border-slate-800/80 overflow-hidden mb-6">
          
          {/* Card Header */}
          <View className="p-4 border-b border-slate-800/80 flex-row items-center">
            <View className="w-8 h-8 rounded-lg bg-amber-950/60 border border-amber-500/40 items-center justify-center mr-2.5">
              <AlertTriangle size={16} color="#f59e0b" />
            </View>
            <Text className="text-white font-bold text-base tracking-tight">REAL-TIME VIOLATIONS</Text>
          </View>

          {/* Violations Items List */}
          <View className="p-4">
            {loading ? (
              <ActivityIndicator size="large" color="#f59e0b" className="py-4" />
            ) : realtimeViolations.length > 0 ? (
              realtimeViolations.map((v, idx) => (
                <View 
                  key={idx} 
                  className={`flex-row items-center justify-between py-3.5 ${
                    idx < realtimeViolations.length - 1 ? 'border-b border-slate-800/60' : ''
                  }`}
                >
                  <View className="flex-row items-center flex-1 mr-2">
                    <View className="w-10 h-10 rounded-xl bg-amber-950/60 border border-amber-500/30 items-center justify-center mr-3">
                      <HardHat size={18} color="#f59e0b" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-white font-bold text-sm" numberOfLines={1}>{v.title}</Text>
                      <Text className="text-slate-400 text-xs mt-0.5" numberOfLines={1}>{v.location}</Text>
                    </View>
                  </View>

                  <View className="items-end">
                    <Text className="text-slate-400 text-xs font-medium mb-0.5">{v.time}</Text>
                    <View className="flex-row items-center">
                      <View className="w-1.5 h-1.5 rounded-full mr-1.5" style={{ backgroundColor: v.severityColor }} />
                      <Text className="text-xs font-bold" style={{ color: v.severityColor }}>{v.severity}</Text>
                    </View>
                  </View>
                </View>
              ))
            ) : (
              <View className="py-6 items-center justify-center">
                <Activity size={24} color="#475569" className="mb-2" />
                <Text className="text-slate-500 text-xs font-medium text-center">No real-time safety violations detected.</Text>
              </View>
            )}
          </View>

        </View>

      </ScrollView>
    </View>
  );
}
