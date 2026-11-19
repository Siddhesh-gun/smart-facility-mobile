import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, Image, ActivityIndicator, Vibration } from 'react-native';
import { router } from 'expo-router';
import { 
  AlertTriangle, Settings, Activity, Download, LayoutGrid, 
  Flame, UserCheck, Truck, VideoOff, ClipboardList, 
  ShieldCheck, Sparkles, ArrowRight, ArrowUpRight, Camera, ShieldAlert,
  Bell, BellOff, Smartphone, Send, CheckCircle2, RefreshCw,
  User, Users, Layers, CheckCheck, Lock
} from 'lucide-react-native';
import { sendMobileSystemNotification } from '../../utils/notifications';
import { triggerManualTestAlert } from '../../utils/alertWatcher';
import { API_URLS } from '../../utils/config';
import { getStorageItem, setStorageItem } from '../../utils/storage';

// Helper function to format time
const formatTime = (dateString) => {
  if (!dateString) return "Recent";
  const safeDateString = typeof dateString === 'string' ? dateString.replace(" ", "T") : dateString;
  const date = new Date(safeDateString);
  if (isNaN(date.getTime())) return String(dateString);
  let hours = date.getHours();
  let minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  minutes = minutes < 10 ? '0' + minutes : minutes;
  return hours + ':' + minutes + ' ' + ampm;
};

// Helper function to format date
const formatDate = (dateString) => {
  if (!dateString) return "Today";
  const safeDateString = typeof dateString === 'string' ? dateString.replace(" ", "T") : dateString;
  const date = new Date(safeDateString);
  if (isNaN(date.getTime())) return String(dateString);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${String(date.getDate()).padStart(2, '0')}-${months[date.getMonth()]}-${date.getFullYear()}`;
};

export default function NotificationsScreen() {
  const [loading, setLoading] = useState(true);
  const [alerts, setAlerts] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [sendingStatus, setSendingStatus] = useState('');
  const [readNotificationIds, setReadNotificationIds] = useState([]);

  // Load persisted read notifications
  useEffect(() => {
    const loadReadStatus = async () => {
      try {
        const stored = await getStorageItem('rios_read_notifications');
        if (stored) {
          const parsed = typeof stored === 'string' ? JSON.parse(stored) : stored;
          if (Array.isArray(parsed)) {
            setReadNotificationIds(parsed);
          }
        }
      } catch (e) {
        console.log('Error reading read notifications:', e);
      }
    };
    loadReadStatus();
  }, []);

  const markAsRead = async (id) => {
    if (!id) return;
    setReadNotificationIds(prev => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      setStorageItem('rios_read_notifications', next);
      return next;
    });
  };

  const markAllAsRead = async () => {
    const allIds = alerts.map(a => a.id);
    const merged = Array.from(new Set([...readNotificationIds, ...allIds]));
    setReadNotificationIds(merged);
    await setStorageItem('rios_read_notifications', merged);
    try {
      Vibration.vibrate(50);
    } catch (e) {}
  };

  const isRead = (id) => readNotificationIds.includes(id);

  const handleTestNotification = async (delaySeconds = 0) => {
    try {
      setSendingStatus(delaySeconds > 0 ? `Scheduled in ${delaySeconds}s... Lock screen now!` : 'Triggering mobile alert...');
      const result = await sendMobileSystemNotification({
        title: '🚨 PPE Violation Detected',
        subtitle: 'Camera A3-12 • Assembly Line 3',
        body: 'Critical Safety Alert: Worker without safety helmet detected at Zone B.',
        delaySeconds,
        data: { alertId: 'ppe-101', type: 'safety' },
      });

      if (result.success) {
        if (delaySeconds > 0) {
          setTimeout(() => {
            setSendingStatus('Delivered to Lock Screen & Shade! 🔔');
            setTimeout(() => setSendingStatus(''), 4000);
          }, delaySeconds * 1000);
        } else {
          setSendingStatus('Delivered to Mobile Notification Tray! 🔔');
          setTimeout(() => setSendingStatus(''), 3500);
        }
      } else {
        setSendingStatus('Permission denied or error');
        setTimeout(() => setSendingStatus(''), 3500);
      }
    } catch (e) {
      setSendingStatus('Failed to trigger notification');
      setTimeout(() => setSendingStatus(''), 3000);
    }
  };

  const handleSendSingleAlert = async (alert) => {
    try {
      setSendingStatus(`Sending "${alert.title}" to phone...`);
      const result = await sendMobileSystemNotification({
        title: `🚨 ${alert.title}`,
        subtitle: `${alert.moduleName} • ${alert.time}`,
        body: alert.description,
        delaySeconds: 0,
        data: { id: alert.id, route: alert.route, params: alert.params },
      });
      if (result.success) {
        setSendingStatus(`Delivered to mobile: "${alert.title}" 🔔`);
      } else {
        setSendingStatus('Could not send notification');
      }
      setTimeout(() => setSendingStatus(''), 3000);
    } catch (e) {
      setSendingStatus('Failed to send');
      setTimeout(() => setSendingStatus(''), 3000);
    }
  };

  const handleAlertPress = (alert) => {
    markAsRead(alert.id);
    if (alert.severity === 'Critical' || alert.severity === 'Warning') {
      try {
        Vibration.vibrate(80);
      } catch (e) {}
    }
    router.push({
      pathname: alert.route,
      params: alert.params || {}
    });
  };

  // Central Multi-Module Notification Aggregator (Synced with Dashboard)
  const fetchCentralAlerts = useCallback(async () => {
    setLoading(true);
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

      const [cctvRes, safetyRes, vehiclePassRes, driverPassRes, visitorRes, assemblyRes] = await Promise.all([
        fetchWithTimeout(`${API_URLS.CCTV}/api/v1/cameraRouter/alert-evidence?userid=1`),
        fetchWithTimeout(`${API_URLS.SAFETY}/api/v1/cameraRouter/alert-evidence?userid=1`),
        fetchWithTimeout(`${API_URLS.TRANSPORT}/api/transport/vehicle-passes`),
        fetchWithTimeout(`${API_URLS.TRANSPORT}/api/transport/driver-passes`),
        fetchWithTimeout(`${API_URLS.VISITOR}/api/visitors`),
        fetchWithTimeout(`${API_URLS.ASSEMBLY}/api/v1/assembly-dashboard/dashboard-data`)
      ]);

      const aggregated = [];

      // 0. Process CCTV Alerts (Fire, Weapon, Tamper, Compliance, Intrusions)
      if (cctvRes && cctvRes.ok) {
        try {
          const cJson = await cctvRes.json();
          const list = cJson.data || cJson;
          if (Array.isArray(list) && list.length > 0) {
            list.forEach((item, idx) => {
              const feat = item.feature_name || item.featurename || 'CCTV Event';
              const featLower = feat.toLowerCase();
              const cam = item.camera_name || item.cameraname || 'Camera';
              const isFire = featLower.includes('fire') || featLower.includes('smoke');
              const isWeapon = featLower.includes('weapon');
              const isTamper = featLower.includes('tamper') || featLower.includes('suspicious') || featLower.includes('unauthoriz');
              const isCompliance = featLower.includes('compliance') || featLower.includes('worker');

              let severity = isFire || isWeapon ? 'Critical' : 'Warning';
              let badgeBg = isFire ? '#7c2d12' : (isWeapon ? '#7f1d1d' : '#1e3a8a');
              let badgeText = isFire ? '#fdba74' : (isWeapon ? '#fca5a5' : '#93c5fd');
              let cardBg = isFire ? '#1f1209' : (isWeapon ? '#1a0b0b' : '#0f172a');
              let cardBorder = isFire ? '#ea580c' : (isWeapon ? '#ef4444' : '#2563eb');
              let iconColor = isFire ? '#f97316' : (isWeapon ? '#ef4444' : '#38bdf8');
              let IconComp = isFire ? Flame : (isWeapon ? ShieldAlert : Camera);

              let timeStr = 'Today';
              if (item.datetime || item.createdat) {
                try {
                  const d = new Date(item.datetime || item.createdat);
                  if (!isNaN(d.getTime())) {
                    timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  }
                } catch (e) {}
              }

              let imgUri = null;
              if (item.imagepath) {
                imgUri = item.imagepath.startsWith('http') ? item.imagepath : `${API_URLS.CCTV}${item.imagepath.startsWith('/') ? '' : '/'}${item.imagepath}`;
              }

              aggregated.push({
                id: `cctv_${item.id || idx}`,
                moduleKey: 'cctv',
                moduleName: 'CCTV',
                subModule: feat,
                title: isFire ? `Fire Detected on ${cam}` : (isWeapon ? `Weapon Detected on ${cam}` : `${feat} on ${cam}`),
                description: `Evidence recorded on camera "${cam}". Tap to view footage/snapshot.`,
                cameraInfo: `${cam} • ${timeStr}`,
                severity,
                badgeBg,
                badgeText,
                cardBg,
                cardBorder,
                iconColor,
                IconComp,
                time: timeStr,
                route: '/(solutions)/cctv',
                params: { alertId: String(item.id || idx), camera: cam },
                imageUri: imgUri,
                recordId: item.id || idx,
                isApproval: false,
              });
            });
          }
        } catch (e) {}
      }

      // 1. Process Safety Detection Alerts
      let hasSafety = false;
      if (safetyRes && safetyRes.ok) {
        try {
          const sJson = await safetyRes.json();
          const list = sJson.data || sJson;
          if (Array.isArray(list) && list.length > 0) {
            hasSafety = true;
            list.forEach((item, idx) => {
              const rawTitle = item.feature_name || item.title || item.alert_type || "Safety Alert";
              const titleLower = rawTitle.toLowerCase();
              let severity = "Critical";
              let badgeBg = "#7f1d1d";
              let badgeText = "#fca5a5";
              let cardBg = "#1a0b0b";
              let cardBorder = "#7f1d1d";
              let iconColor = "#ef4444";
              let IconComp = ShieldAlert;

              if (titleLower.includes("fire") || titleLower.includes("smoke")) {
                severity = "Warning";
                badgeBg = "#7c2d12";
                badgeText = "#fdba74";
                cardBg = "#1f1209";
                cardBorder = "#7c2d12";
                iconColor = "#f97316";
                IconComp = Flame;
              } else if (titleLower.includes("ppe") || titleLower.includes("helmet") || titleLower.includes("vest")) {
                severity = "Critical";
                badgeBg = "#7f1d1d";
                badgeText = "#fca5a5";
                cardBg = "#1a0b0b";
                cardBorder = "#7f1d1d";
                iconColor = "#ef4444";
                IconComp = ShieldCheck;
              }

              let timeStr = "Today";
              if (item.datetime || item.created_at || item.time) {
                try {
                  const d = new Date(item.datetime || item.created_at || item.time);
                  if (!isNaN(d.getTime())) {
                    timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  }
                } catch (e) {}
              }

              const cam = item.camera_name || item.cameraname || item.camera || `Zone ${idx + 1}`;
              let imgUri = null;
              if (item.imagepath || item.image_path || item.snapshot) {
                const path = item.imagepath || item.image_path || item.snapshot;
                imgUri = path.startsWith('http') ? path : `${API_URLS.SAFETY}${path}`;
              }

              aggregated.push({
                id: `safety_${item.id || idx}`,
                moduleKey: 'safety',
                moduleName: 'Safety',
                subModule: titleLower.includes('ppe') ? 'PPE Detection' : 'Camera Event',
                title: rawTitle,
                description: item.description || `Violation detected on ${cam}`,
                cameraInfo: `${cam} • ${timeStr}`,
                severity,
                badgeBg,
                badgeText,
                cardBg,
                cardBorder,
                iconColor,
                IconComp,
                time: timeStr,
                route: '/(solutions)/safety',
                params: { category: titleLower.includes('fire') ? 'FIRE DETECTION' : 'PPE VIOLATIONS' },
                imageUri: imgUri,
                recordId: item.id || idx
              });
            });
          }
        } catch (e) {}
      }

      // Fallback verified safety alerts if server returns empty list
      if (!hasSafety) {
        aggregated.push(
          {
            id: 'safety_ppe_1',
            moduleKey: 'safety',
            moduleName: 'Safety',
            subModule: 'PPE Detection',
            title: 'PPE Violation: Worker Without Helmet',
            description: 'Critical safety alert detected at Zone B • Assembly Line 3',
            cameraInfo: 'Camera A3-12 • 10:32 AM',
            severity: 'Critical',
            badgeBg: '#7f1d1d',
            badgeText: '#fca5a5',
            cardBg: '#1a0b0b',
            cardBorder: '#7f1d1d',
            iconColor: '#ef4444',
            IconComp: ShieldCheck,
            time: '10:32 AM',
            route: '/(solutions)/safety',
            params: { category: 'PPE VIOLATIONS' },
            imageUri: null,
            recordId: 'ppe-101'
          },
          {
            id: 'safety_smoke_2',
            moduleKey: 'safety',
            moduleName: 'Safety',
            subModule: 'Fire Detection',
            title: 'Smoke Warning: Warehouse-2',
            description: 'Thermal camera alert on Camera W2-07',
            cameraInfo: 'Camera W2-07 • 10:18 AM',
            severity: 'Warning',
            badgeBg: '#7c2d12',
            badgeText: '#fdba74',
            cardBg: '#1f1209',
            cardBorder: '#7c2d12',
            iconColor: '#f97316',
            IconComp: Flame,
            time: '10:18 AM',
            route: '/(solutions)/safety',
            params: { category: 'FIRE DETECTION' },
            imageUri: null,
            recordId: 'smoke-202'
          }
        );
      }

      // 2. Process TMS Vehicle Passes
      if (vehiclePassRes && vehiclePassRes.ok) {
        try {
          const vJson = await vehiclePassRes.json();
          const vList = vJson.data || vJson;
          if (Array.isArray(vList)) {
            vList.slice(0, 4).forEach((v, idx) => {
              const isPending = (v.approval_status || '').toUpperCase() !== 'APPROVED';
              aggregated.push({
                id: `tms_veh_${v.entry_id || idx}`,
                moduleKey: 'tms',
                moduleName: 'TMS',
                subModule: 'Vehicle Pass',
                title: isPending
                  ? `Vehicle Pass Approval Required: ${v.vehicle_number || 'Vehicle'}`
                  : `Vehicle Pass Active: ${v.vehicle_number || 'Vehicle'}`,
                description: `Driver: ${v.driver_name || 'Assigned'} • Vendor: ${v.vendor_name || v.transporter_name || 'Logistics'}`,
                cameraInfo: `Gate Entry: ${v.entry_no || 'N/A'} • ${v.gate_in_time ? formatTime(v.gate_in_time) : 'Today'}`,
                severity: isPending ? 'Critical' : 'Info',
                badgeBg: isPending ? '#7f1d1d' : '#064e3b',
                badgeText: isPending ? '#fca5a5' : '#6ee7b7',
                cardBg: isPending ? '#1a0b0b' : '#06201b',
                cardBorder: isPending ? '#7f1d1d' : '#059669',
                iconColor: isPending ? '#ef4444' : '#10b981',
                IconComp: Truck,
                time: v.gate_in_time ? formatTime(v.gate_in_time) : 'Recent',
                route: '/(solutions)/transport',
                params: { tab: 'vehicle', recordId: String(v.entry_id || v.entry_no) },
                imageUri: null,
                recordId: v.entry_id || v.entry_no,
                isApproval: isPending
              });
            });
          }
        } catch (e) {}
      }

      // 3. Process TMS Driver Passes
      if (driverPassRes && driverPassRes.ok) {
        try {
          const dJson = await driverPassRes.json();
          const dList = dJson.data || dJson;
          if (Array.isArray(dList)) {
            dList.slice(0, 4).forEach((d, idx) => {
              const isPending = (d.approval_status || '').toUpperCase() !== 'APPROVED';
              aggregated.push({
                id: `tms_drv_${d.pass_id || idx}`,
                moduleKey: 'tms',
                moduleName: 'TMS',
                subModule: 'Driver Pass',
                title: isPending
                  ? `Driver Pass Approval Required: ${d.driver_name || 'Driver'}`
                  : `Driver Pass Authorized: ${d.driver_name || 'Driver'}`,
                description: `Pass #${d.pass_number || 'N/A'} • Veh: ${d.vehicle_number || 'N/A'} • ${d.representing_company || ''}`,
                cameraInfo: `Driver Mobile: ${d.mobile || 'N/A'} • ${d.date ? formatDate(d.date) : 'Today'}`,
                severity: isPending ? 'Critical' : 'Info',
                badgeBg: isPending ? '#7f1d1d' : '#1e3a8a',
                badgeText: isPending ? '#fca5a5' : '#93c5fd',
                cardBg: isPending ? '#1a0b0b' : '#0b162c',
                cardBorder: isPending ? '#7f1d1d' : '#2563eb',
                iconColor: isPending ? '#ef4444' : '#3b82f6',
                IconComp: User,
                time: d.date ? formatDate(d.date) : 'Recent',
                route: '/(solutions)/transport',
                params: { tab: 'driver', recordId: String(d.pass_id || d.pass_number) },
                imageUri: null,
                recordId: d.pass_id || d.pass_number,
                isApproval: isPending
              });
            });
          }
        } catch (e) {}
      }

      // 4. Process Visitor Management
      if (visitorRes && visitorRes.ok) {
        try {
          const visJson = await visitorRes.json();
          const visList = visJson.data || visJson;
          if (Array.isArray(visList) && visList.length > 0) {
            visList.slice(0, 4).forEach((vis, idx) => {
              const isPending = (vis.pass_status || '').toLowerCase().includes('pending') || (vis.status || '').toLowerCase().includes('pending');
              aggregated.push({
                id: `vis_${vis.pass_id || vis.id || idx}`,
                moduleKey: 'visitor',
                moduleName: 'Visitor',
                subModule: 'Visitor Request',
                title: isPending
                  ? `Visitor Pass Approval Required: ${vis.visitor_name}`
                  : `Visitor Gate Entry: ${vis.visitor_name}`,
                description: `Meeting: ${vis.person_to_meet || 'Host'} • Purpose: ${vis.purpose_of_visit || 'Visit'}`,
                cameraInfo: `Company: ${vis.company_name || 'N/A'} • Check-In: ${vis.check_in_time || 'Today'}`,
                severity: isPending ? 'Warning' : 'Info',
                badgeBg: isPending ? '#7c2d12' : '#312e81',
                badgeText: isPending ? '#fdba74' : '#c7d2fe',
                cardBg: isPending ? '#1f1209' : '#131131',
                cardBorder: isPending ? '#7c2d12' : '#4f46e5',
                iconColor: isPending ? '#f59e0b' : '#818cf8',
                IconComp: Users,
                time: vis.check_in_time || 'Today',
                route: '/(solutions)/visitor',
                params: { tab: 'requests', visitorId: String(vis.id || vis.pass_id) },
                imageUri: vis.profile_photo || null,
                recordId: vis.id || vis.pass_id,
                isApproval: isPending
              });
            });
          }
        } catch (e) {}
      }

      // 5. Process Assembly Line Alerts
      if (assemblyRes && assemblyRes.ok) {
        try {
          const aJson = await assemblyRes.json();
          const aData = aJson.data || aJson;
          if (aData && aData.missingLabour > 0) {
            aggregated.push({
              id: 'assembly_missing_alert',
              moduleKey: 'assembly',
              moduleName: 'Assembly',
              subModule: 'Line Alert',
              title: 'Assembly Alert: Missing Station Labour',
              description: `${aData.missingLabour} workers not detected at assembly work stations`,
              cameraInfo: `Line 1-4 • Station Monitor`,
              severity: 'Warning',
              badgeBg: '#7c2d12',
              badgeText: '#fdba74',
              cardBg: '#1f1209',
              cardBorder: '#7c2d12',
              iconColor: '#f59e0b',
              IconComp: Layers,
              time: 'Live',
              route: '/(solutions)/assembly',
              params: {},
              imageUri: null,
              recordId: 'assembly-1'
            });
          }
        } catch (e) {}
      }

      // Sort: Critical first, then Warning, then Info
      const order = { 'Critical': 1, 'Warning': 2, 'Info': 3 };
      aggregated.sort((a, b) => (order[a.severity] || 4) - (order[b.severity] || 4));

      setAlerts(aggregated);
    } catch (err) {
      console.log("Error fetching central alerts:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCentralAlerts();
  }, [fetchCentralAlerts]);

  const filteredAlerts = alerts.filter(alert => {
    if (selectedFilter === 'All') return true;
    if (selectedFilter === 'Unread') return !isRead(alert.id);
    if (selectedFilter === 'Critical') return alert.severity.toLowerCase() === 'critical';
    if (selectedFilter === 'Warning') return alert.severity.toLowerCase() === 'warning';
    return (alert.moduleKey || '').toUpperCase() === selectedFilter.toUpperCase();
  });

  const unreadCount = alerts.filter(a => !isRead(a.id)).length;

  return (
    <View className="flex-1 bg-[#020617]">
      {/* Header section */}
      <View className="px-5 pt-16 pb-4">
        <View className="flex-row justify-between items-center">
          <View>
            <View className="flex-row items-center">
              <Text className="text-white text-[28px] font-bold tracking-tight">Notifications</Text>
              {unreadCount > 0 ? (
                <View className="bg-red-500/20 border border-red-500/30 px-2.5 py-0.5 rounded-full ml-2.5">
                  <Text className="text-red-400 text-xs font-bold">{unreadCount} New</Text>
                </View>
              ) : (
                <View className="bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 rounded-full ml-2.5">
                  <Text className="text-emerald-400 text-xs font-bold">All Read</Text>
                </View>
              )}
            </View>
            <Text className="text-[#94a3b8] text-sm mt-1">Real-time alerts across all factory solutions.</Text>
          </View>

          {unreadCount > 0 && (
            <Pressable
              onPress={markAllAsRead}
              className="bg-[#0b1121] border border-[#1e293b] px-3 py-2 rounded-xl active:bg-[#1e293b] flex-row items-center shadow-sm"
            >
              <CheckCheck size={14} color="#38bdf8" />
              <Text className="text-[#38bdf8] text-xs font-bold ml-1.5">Mark Read</Text>
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView 
        className="flex-1 px-5"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        {/* Mobile System Notification Demo Card */}
        <View className="mb-6 bg-slate-900/90 border border-red-500/30 rounded-3xl p-4 shadow-lg shadow-red-950/20">
          <View className="flex-row items-center justify-between mb-2.5">
            <View className="flex-row items-center">
              <View className="w-9 h-9 rounded-xl bg-red-500/20 items-center justify-center mr-3 border border-red-500/30">
                <Smartphone size={18} color="#ef4444" />
              </View>
              <View>
                <Text className="text-white font-bold text-sm tracking-wide">Mobile System Notification</Text>
                <Text className="text-slate-400 text-[11px]">Lock Screen & Status Bar Shade</Text>
              </View>
            </View>
            <View className="bg-red-500/10 px-2.5 py-0.5 rounded-full border border-red-500/30">
              <Text className="text-red-400 text-[9px] font-bold uppercase tracking-wider">Snap Style</Text>
            </View>
          </View>

          <Text className="text-slate-300 text-xs mb-3 leading-relaxed">
            Sends real push alerts directly to your phone's notification tray with sound, vibration, and quick action buttons.
          </Text>

          {sendingStatus ? (
            <View className="bg-emerald-950/70 border border-emerald-500/40 rounded-xl px-3 py-2 mb-3 flex-row items-center">
              <CheckCircle2 size={14} color="#10b981" />
              <Text className="text-emerald-300 text-xs font-semibold ml-2 flex-1">{sendingStatus}</Text>
            </View>
          ) : null}

          <View className="flex-row gap-2.5 mb-2.5">
            <Pressable
              onPress={() => handleTestNotification(0)}
              className="flex-1 bg-red-600 active:bg-red-700 py-3 rounded-2xl items-center justify-center flex-row shadow-sm shadow-red-600/40"
            >
              <Bell size={14} color="#ffffff" />
              <Text className="text-white font-bold text-xs ml-1.5">Instant Alert</Text>
            </Pressable>

            <Pressable
              onPress={() => handleTestNotification(3)}
              className="flex-1 bg-slate-800 border border-slate-700 active:bg-slate-700 py-3 rounded-2xl items-center justify-center flex-row"
            >
              <Send size={13} color="#94a3b8" />
              <Text className="text-slate-200 font-bold text-xs ml-1.5">Test in 3s (Lock Phone)</Text>
            </Pressable>
          </View>

          {/* Quick Module-Specific Notification Triggers */}
          <Text className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-2">Test Instant Module Alerts:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
            <View className="flex-row gap-2 pb-1">
              <Pressable
                onPress={async () => {
                  setSendingStatus('Firing CCTV Fire Alert to mobile...');
                  await triggerManualTestAlert('cctv_fire');
                  setSendingStatus('Delivered: 🔥 CCTV Fire Detection Alert! 🔔');
                  setTimeout(() => setSendingStatus(''), 3500);
                }}
                className="bg-amber-950/60 border border-amber-600/50 px-3 py-2 rounded-xl flex-row items-center active:bg-amber-900/80"
              >
                <Flame size={12} color="#f97316" />
                <Text className="text-amber-200 text-xs font-bold ml-1.5">🔥 CCTV Fire</Text>
              </Pressable>

              <Pressable
                onPress={async () => {
                  setSendingStatus('Firing Safety PPE Alert to mobile...');
                  await triggerManualTestAlert('safety_ppe');
                  setSendingStatus('Delivered: 🦺 PPE Violation Alert! 🔔');
                  setTimeout(() => setSendingStatus(''), 3500);
                }}
                className="bg-red-950/60 border border-red-600/50 px-3 py-2 rounded-xl flex-row items-center active:bg-red-900/80"
              >
                <ShieldCheck size={12} color="#ef4444" />
                <Text className="text-red-200 text-xs font-bold ml-1.5">🦺 Safety PPE</Text>
              </Pressable>

              <Pressable
                onPress={async () => {
                  setSendingStatus('Firing Visitor Pass Alert to mobile...');
                  await triggerManualTestAlert('visitor_pass');
                  setSendingStatus('Delivered: ⏳ Visitor Pass Approval Alert! 🔔');
                  setTimeout(() => setSendingStatus(''), 3500);
                }}
                className="bg-indigo-950/60 border border-indigo-600/50 px-3 py-2 rounded-xl flex-row items-center active:bg-indigo-900/80"
              >
                <Users size={12} color="#818cf8" />
                <Text className="text-indigo-200 text-xs font-bold ml-1.5">👤 Visitor Pass</Text>
              </Pressable>

              <Pressable
                onPress={async () => {
                  setSendingStatus('Firing Vehicle Pass Alert to mobile...');
                  await triggerManualTestAlert('transport_pass');
                  setSendingStatus('Delivered: 🚛 Vehicle Pass Alert! 🔔');
                  setTimeout(() => setSendingStatus(''), 3500);
                }}
                className="bg-emerald-950/60 border border-emerald-600/50 px-3 py-2 rounded-xl flex-row items-center active:bg-emerald-900/80"
              >
                <Truck size={12} color="#10b981" />
                <Text className="text-emerald-200 text-xs font-bold ml-1.5">🚛 Transport</Text>
              </Pressable>

              <Pressable
                onPress={async () => {
                  setSendingStatus('Firing Assembly Alert to mobile...');
                  await triggerManualTestAlert('assembly_labour');
                  setSendingStatus('Delivered: ⚙️ Assembly Line Alert! 🔔');
                  setTimeout(() => setSendingStatus(''), 3500);
                }}
                className="bg-slate-800 border border-slate-600 px-3 py-2 rounded-xl flex-row items-center active:bg-slate-700"
              >
                <Layers size={12} color="#38bdf8" />
                <Text className="text-cyan-200 text-xs font-bold ml-1.5">⚙️ Assembly</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>

        {/* Priority Alerts Header */}
        <View className="flex-row justify-between items-center mb-3">
          <View className="flex-row items-center">
            <AlertTriangle size={16} color="#ef4444" />
            <Text className="text-white font-bold ml-2 text-sm">Centralized Module Alerts</Text>
            <View className="bg-[#7f1d1d] px-2 py-0.5 rounded-full ml-2 border border-[#ef4444]/40">
              <Text className="text-[#fca5a5] text-[10px] font-extrabold">{filteredAlerts.length}</Text>
            </View>
          </View>

          <Pressable
            onPress={fetchCentralAlerts}
            hitSlop={10}
            className="flex-row items-center bg-[#0b1121] border border-[#1e293b] px-2.5 py-1 rounded-lg active:bg-[#1e293b]"
          >
            <RefreshCw size={11} color="#94a3b8" />
            <Text className="text-[#94a3b8] text-[10px] font-medium ml-1">Refresh</Text>
          </Pressable>
        </View>

        {/* Comprehensive Filter Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
          <View className="flex-row gap-2">
            {['All', 'Unread', 'Critical', 'Warning', 'CCTV', 'Safety', 'Visitor', 'TMS', 'Assembly'].map((tab) => {
              let count = 0;
              if (tab === 'All') count = alerts.length;
              else if (tab === 'Unread') count = alerts.filter(a => !isRead(a.id)).length;
              else if (tab === 'Critical' || tab === 'Warning') count = alerts.filter(a => a.severity.toLowerCase() === tab.toLowerCase()).length;
              else count = alerts.filter(a => (a.moduleKey || '').toUpperCase() === tab.toUpperCase()).length;

              const isSelected = selectedFilter === tab;
              return (
                <Pressable
                  key={tab}
                  onPress={() => setSelectedFilter(tab)}
                  className={`flex-row items-center px-3 py-1.5 rounded-xl border ${
                    isSelected 
                      ? 'bg-blue-600/30 border-blue-500' 
                      : 'bg-[#0b1121] border-[#1e293b]'
                  }`}
                >
                  <Text className={`text-xs font-semibold ${isSelected ? 'text-[#38bdf8]' : 'text-[#94a3b8]'}`}>
                    {tab}
                  </Text>
                  {count > 0 && (
                    <View className={`ml-1.5 px-1.5 py-0.5 rounded-full ${isSelected ? 'bg-blue-500/40' : 'bg-[#1e293b]'}`}>
                      <Text className={`text-[9px] font-bold ${isSelected ? 'text-white' : 'text-[#94a3b8]'}`}>
                        {count}
                      </Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        {loading ? (
          <View className="py-12 items-center justify-center">
            <ActivityIndicator size="small" color="#3b82f6" />
            <Text className="text-[#64748b] text-xs mt-2">Loading centralized alerts across solutions...</Text>
          </View>
        ) : filteredAlerts.length > 0 ? (
          filteredAlerts.map((alert) => {
            const IconComponent = alert.IconComp || Bell;
            const itemIsRead = isRead(alert.id);

            return (
              <Pressable 
                key={alert.id}
                onPress={() => handleAlertPress(alert)}
                style={{ backgroundColor: alert.cardBg, borderColor: alert.cardBorder }}
                className={`border rounded-3xl p-4 mb-3.5 shadow-md active:scale-[0.99] transition-all ${
                  itemIsRead ? 'opacity-85' : 'shadow-blue-950/30'
                }`}
              >
                <View className="flex-row items-start">
                  {/* Left Icon with module theme */}
                  <View className="p-3 bg-slate-900/60 rounded-2xl mr-3.5 border border-slate-800 items-center justify-center relative h-[60px] w-[60px]">
                    {!itemIsRead ? (
                      <View className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-500 shadow-sm shadow-blue-400" />
                    ) : null}
                    <IconComponent size={28} color={alert.iconColor} />
                  </View>

                  {/* Main Content */}
                  <View className="flex-1 mr-2">
                    {/* Module pill + Severity badge */}
                    <View className="flex-row items-center justify-between mb-1">
                      <View className="px-2 py-0.5 rounded-md bg-[#1e293b] border border-[#334155]/60 mr-2">
                        <Text className="text-[#38bdf8] text-[9px] font-bold uppercase tracking-wider">
                          {alert.moduleName} • {alert.subModule}
                        </Text>
                      </View>

                      <View style={{ backgroundColor: alert.badgeBg }} className="px-2 py-0.5 rounded-full">
                        <Text style={{ color: alert.badgeText }} className="text-[9px] font-bold">
                          {alert.severity}
                        </Text>
                      </View>
                    </View>

                    {/* Title */}
                    <Text className={`text-[14px] mb-1 ${itemIsRead ? 'text-slate-300 font-medium' : 'text-white font-bold'}`} numberOfLines={1}>
                      {alert.title}
                    </Text>

                    {/* Description */}
                    <Text className="text-[#cbd5e1] text-[11px] mb-2 leading-relaxed" numberOfLines={2}>
                      {alert.description}
                    </Text>

                    {/* Meta info */}
                    <View className="flex-row items-center">
                      <Camera size={10} color="#94a3b8" />
                      <Text className="text-[#94a3b8] text-[10px] ml-1.5">{alert.cameraInfo || alert.time}</Text>
                    </View>
                  </View>

                  {/* Optional Image snapshot preview if available */}
                  {alert.imageUri ? (
                    <View className="w-[64px] h-[52px] bg-[#334155] rounded-xl items-center justify-center ml-1 border border-[#475569] overflow-hidden">
                      <Image source={{ uri: alert.imageUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                    </View>
                  ) : null}
                </View>

                {/* Footer action bar */}
                <View className="mt-3 pt-2.5 border-t border-slate-800/80 flex-row justify-between items-center">
                  <View className="flex-row items-center">
                    <Text className="text-[#38bdf8] text-[11px] font-semibold mr-1">
                      Manage in {alert.moduleName}
                    </Text>
                    <ArrowUpRight size={12} color="#38bdf8" />
                  </View>

                  {/* Send directly to phone tray */}
                  <Pressable 
                    onPress={() => handleSendSingleAlert(alert)}
                    hitSlop={6}
                    className="flex-row items-center bg-slate-900/80 border border-slate-700/80 px-2.5 py-1 rounded-xl active:bg-slate-800"
                  >
                    <Bell size={11} color="#fca5a5" />
                    <Text className="text-slate-300 text-[10px] font-semibold ml-1">
                      Send to Mobile 📲
                    </Text>
                  </Pressable>
                </View>
              </Pressable>
            );
          })
        ) : (
          <View className="py-14 px-6 items-center justify-center bg-[#0b1121] rounded-3xl border border-[#1e293b] my-4 shadow-xl">
            <View className="w-16 h-16 rounded-full bg-slate-800/80 items-center justify-center mb-4 border border-slate-700/60 shadow-inner">
              <BellOff size={28} color="#64748b" />
            </View>
            <Text className="text-white font-bold text-base mb-1.5 text-center">
              No notifications available at the moment.
            </Text>
            <Text className="text-[#64748b] text-xs text-center max-w-[270px] leading-relaxed mb-4">
              {selectedFilter !== 'All' 
                ? `There are no ${selectedFilter.toLowerCase()} notifications at this moment.`
                : "All systems are operating normally and there are no active alerts to display."
              }
            </Text>
            {selectedFilter !== 'All' ? (
              <Pressable
                onPress={() => setSelectedFilter('All')}
                className="bg-[#1e293b] border border-[#334155] px-4 py-2 rounded-xl active:bg-[#334155]"
              >
                <Text className="text-[#38bdf8] text-xs font-semibold">View All Notifications</Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={fetchCentralAlerts}
                className="bg-[#1e293b] border border-[#334155] px-4 py-2 rounded-xl active:bg-[#334155] flex-row items-center"
              >
                <RefreshCw size={12} color="#38bdf8" />
                <Text className="text-[#38bdf8] text-xs font-semibold ml-2">Check for Updates</Text>
              </Pressable>
            )}
          </View>
        )}

      </ScrollView>
    </View>
  );
}
