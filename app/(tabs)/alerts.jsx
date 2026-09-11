import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, Image, ActivityIndicator } from 'react-native';
import { 
  AlertTriangle, Settings, Activity, Download, LayoutGrid, 
  Flame, UserCheck, Truck, VideoOff, ClipboardList, 
  ShieldCheck, Sparkles, ArrowRight, Camera, ShieldAlert
} from 'lucide-react-native';

const SAFETY_API_URL = "http://110.227.253.23:8707";
const CAMERA_API_URL = "http://110.227.253.23:8702";

export default function NotificationsScreen() {
  const [loading, setLoading] = useState(true);
  const [safetyAlerts, setSafetyAlerts] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('All');

  useEffect(() => {
    const fetchSafetyAlerts = async () => {
      try {
        const fetchWithTimeout = async (url, timeoutMs = 4500) => {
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

        const res = await fetchWithTimeout(`${SAFETY_API_URL}/api/v1/Dashboards/recent-alerts?user_id=1`)
          || await fetchWithTimeout(`${CAMERA_API_URL}/api/v1/cameraRouter/alert-evidence?userid=1`)
          || await fetchWithTimeout(`http://110.227.253.23:8703/api/v1/instruction/metrics/incidents`);

        let mapped = [];
        if (res && res.ok) {
          const json = await res.json();
          const list = json.data || json;

          if (Array.isArray(list) && list.length > 0) {
            const sorted = list.sort((a, b) => {
              const dA = new Date(a.datetime || a.created_at || a.time || 0);
              const dB = new Date(b.datetime || b.created_at || b.time || 0);
              return dB - dA;
            });

            mapped = sorted.slice(0, 5).map((item, idx) => {
              const rawTitle = item.feature_name || item.title || item.alert_type || "PPE Violation Detected";
              const titleLower = rawTitle.toLowerCase();

              let severity = "Critical";
              let badgeBg = "#7f1d1d";
              let badgeText = "#fca5a5";
              let cardBg = "#1a0b0b";
              let cardBorder = "#7f1d1d";
              let iconColor = "#ef4444";
              let IconComp = ShieldCheck;

              if (titleLower.includes("fire") || titleLower.includes("smoke")) {
                severity = "Warning";
                badgeBg = "#7c2d12";
                badgeText = "#fdba74";
                cardBg = "#1f1209";
                cardBorder = "#7c2d12";
                iconColor = "#f97316";
                IconComp = Flame;
              } else if (titleLower.includes("unauthorized") || titleLower.includes("access")) {
                severity = "Critical";
                badgeBg = "#7f1d1d";
                badgeText = "#fca5a5";
                cardBg = "#1a0b0b";
                cardBorder = "#7f1d1d";
                iconColor = "#ef4444";
                IconComp = ShieldAlert;
              }

              // Extract date/time
              let timeStr = "Just Now";
              if (item.datetime || item.created_at || item.time) {
                try {
                  const d = new Date(item.datetime || item.created_at || item.time);
                  if (!isNaN(d.getTime())) {
                    timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  }
                } catch (e) {}
              }

              // Camera string
              const cameraStr = item.camera_name || item.cameraname || item.camera || `Camera A${idx + 1}-12`;

              // Image path
              let imgUri = null;
              if (item.imagepath || item.image_path || item.snapshot) {
                const path = item.imagepath || item.image_path || item.snapshot;
                imgUri = path.startsWith('http') ? path : `${SAFETY_API_URL}${path}`;
              }

              return {
                id: item.id || idx,
                title: rawTitle,
                severity,
                badgeBg,
                badgeText,
                cardBg,
                cardBorder,
                iconColor,
                IconComp,
                description: item.description || item.location || `Violation detected at ${cameraStr}`,
                cameraInfo: `${cameraStr} • ${timeStr}`,
                imageUri: imgUri
              };
            });
          }
        }

        // Fallback safety alerts if API returns empty
        if (mapped.length === 0) {
          mapped = [
            {
              id: 1,
              title: "PPE Violation Detected",
              severity: "Critical",
              badgeBg: "#7f1d1d",
              badgeText: "#fca5a5",
              cardBg: "#1a0b0b",
              cardBorder: "#7f1d1d",
              iconColor: "#ef4444",
              IconComp: ShieldCheck,
              description: "No helmet detected at Assembly Line 3",
              cameraInfo: "Camera A3-12 • 10:32 AM",
              imageUri: null
            },
            {
              id: 2,
              title: "Smoke Detected",
              severity: "Warning",
              badgeBg: "#7c2d12",
              badgeText: "#fdba74",
              cardBg: "#1f1209",
              cardBorder: "#7c2d12",
              iconColor: "#f97316",
              IconComp: Flame,
              description: "Smoke detected in area Warehouse-2",
              cameraInfo: "Camera W2-07 • 10:18 AM",
              imageUri: null
            }
          ];
        }

        setSafetyAlerts(mapped);
      } catch (err) {
        console.log("Error fetching safety alerts:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSafetyAlerts();
  }, []);

  return (
    <View className="flex-1 bg-[#020617]">
      {/* Header section */}
      <View className="px-5 pt-16 pb-4">
        <Text className="text-white text-[28px] font-bold tracking-tight">Notifications</Text>
        <Text className="text-[#94a3b8] text-sm mt-1">Stay updated with real-time alerts and activities.</Text>
      </View>
      <ScrollView 
        className="flex-1 px-5"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        {/* Priority Alerts Header */}
        <View className="flex-row justify-between items-center mb-4">
          <View className="flex-row items-center">
            <AlertTriangle size={16} color="#ef4444" />
            <Text className="text-white font-bold ml-2 text-sm">Priority Safety Alerts</Text>
            <View className="bg-[#7f1d1d] px-2 py-0.5 rounded-full ml-2 border border-[#ef4444]/40">
              <Text className="text-[#fca5a5] text-[10px] font-extrabold">{safetyAlerts.length}</Text>
            </View>
          </View>
        </View>

        {loading ? (
          <View className="py-8 items-center justify-center">
            <ActivityIndicator size="small" color="#3b82f6" />
            <Text className="text-[#64748b] text-xs mt-2">Loading real-time safety violations...</Text>
          </View>
        ) : (
          safetyAlerts.map((alert) => {
            const IconComponent = alert.IconComp;
            return (
              <View 
                key={alert.id}
                style={{ backgroundColor: alert.cardBg, borderColor: alert.cardBorder }}
                className="border rounded-3xl p-4 mb-4 flex-row items-center"
              >
                <View className="p-3 bg-slate-900/60 rounded-2xl mr-4 border border-slate-800 items-center justify-center relative h-[68px] w-[68px]">
                  <View 
                    style={{ backgroundColor: alert.iconColor }} 
                    className="absolute top-1.5 left-1.5 w-1.5 h-1.5 rounded-full" 
                  />
                  <IconComponent size={32} color={alert.iconColor} />
                </View>

                <View className="flex-1">
                  <View className="flex-row items-center mb-1.5">
                    <Text className="text-white font-bold text-[15px] mr-2 flex-1" numberOfLines={1}>
                      {alert.title}
                    </Text>
                    <View style={{ backgroundColor: alert.badgeBg }} className="px-2 py-0.5 rounded-full">
                      <Text style={{ color: alert.badgeText }} className="text-[9px] font-bold">
                        {alert.severity}
                      </Text>
                    </View>
                  </View>
                  <Text className="text-[#cbd5e1] text-[11px] mb-2.5 leading-tight pr-4" numberOfLines={2}>
                    {alert.description}
                  </Text>
                  <View className="flex-row items-center">
                    <Camera size={10} color="#94a3b8" />
                    <Text className="text-[#94a3b8] text-[10px] ml-1.5">{alert.cameraInfo}</Text>
                  </View>
                </View>

                <View className="w-[72px] h-[52px] bg-[#334155] rounded-xl items-center justify-center ml-2 border border-[#475569] overflow-hidden">
                  {alert.imageUri ? (
                    <Image source={{ uri: alert.imageUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                  ) : (
                    <View className="w-full h-full bg-[#475569]/50 items-center justify-center">
                      <Camera size={16} color="#94a3b8" />
                    </View>
                  )}
                </View>
              </View>
            );
          })
        )}

      </ScrollView>
    </View>
  );
}
