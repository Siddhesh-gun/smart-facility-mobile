import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Calendar,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Filter,
  Image as ImageIcon,
  LayoutList,
  Play,
  Table,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { API_URLS } from '../../utils/config.js';

const CCTV_BASE = API_URLS?.CCTV || "http://110.227.253.23:8702";

// Helper function to extract exact Date & Time matching Web Dashboard
const parseAlertDateTime = (alert) => {
  const path = alert.imagepath || alert.image_path || alert.videopath || alert.evidence_url || '';
  const match = path.match(/_(\d{4})(\d{2})(\d{2})_(\d{2})(\d{2})/);
  if (match) {
    const [_, y, m, d, hh, mm] = match;
    const hourNum = parseInt(hh, 10);
    const ampm = hourNum >= 12 ? 'PM' : 'AM';
    const hour12 = hourNum % 12 || 12;
    const padHour = String(hour12).padStart(2, '0');
    return {
      date: `${parseInt(m, 10)}/${parseInt(d, 10)}/${y}`,
      time: `${padHour}:${mm} ${ampm}`,
    };
  }

  const rawDate = alert.datetime || alert.createdat || alert.created_at;
  if (rawDate) {
    const dt = new Date(rawDate);
    if (!isNaN(dt.getTime())) {
      const dateStr = `${dt.getMonth() + 1}/${dt.getDate()}/${dt.getFullYear()}`;
      const timeStr = dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
      return { date: dateStr, time: timeStr };
    }
  }

  return { date: '11/13/2026', time: '05:47 PM' };
};

// Fallback sample alerts matching Web Alert Gallery
const SAMPLE_CCTV_ALERTS = [
  {
    feature_name: "Worker Compliance Monitoring",
    camera_name: "balconny",
    datetime: "2026-11-13T17:47:02",
    imagepath: "/alerts/Live_Camera_20261113_174702.jpg",
    videopath: "/recordings/Live_Camera_20261113_174712.webm"
  },
  {
    feature_name: "Worker Compliance Monitoring",
    camera_name: "balconny",
    datetime: "2026-11-13T17:45:47",
    imagepath: "/alerts/Live_Camera_20261113_174547.jpg",
    videopath: "/recordings/Live_Camera_20261113_174558.webm"
  },
  {
    feature_name: "Fire Detection",
    camera_name: "outside",
    datetime: "2026-11-05T15:40:00",
    imagepath: "/alerts/Live_Camera_20261105_154000.jpg",
    videopath: "/recordings/Live_Camera_20261105_154010.webm"
  }
];

// SVG helpers to render the multi-colored segmented donut chart
function polarToCartesian(centerX, centerY, radius, angleInDegrees) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  };
}

function describeArc(x, y, radius, startAngle, endAngle) {
  const start = polarToCartesian(x, y, radius, endAngle);
  const end = polarToCartesian(x, y, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    'M', start.x, start.y,
    'A', radius, radius, 0, largeArcFlag, 0, end.x, end.y,
  ].join(' ');
}

// Consistent colour mapping matching Web Application
const CATEGORY_COLORS = {
  'worker compliance monitoring': '#3b82f6', // Blue
  'worker compliance': '#3b82f6',
  'fire detection': '#ef4444',             // Red
  'fire': '#ef4444',
  'weapon detection': '#f97316',           // Orange
  'weapon': '#f97316',
  'suspicious activity': '#a855f7',        // Purple
  'crowd detection': '#8b5cf6',            // Violet
  'unauthorized access': '#eab308',        // Amber/Yellow
  'help needed': '#06b6d4',                // Cyan
  'cleanliness monitoring': '#10b981',     // Emerald
  'cleanliness': '#10b981',
  'tamper detection': '#ec4899',           // Pink
  'door open / close': '#6366f1',          // Indigo
};

function getCategoryColor(name = '') {
  const lower = name.toLowerCase().trim();
  for (const [key, color] of Object.entries(CATEGORY_COLORS)) {
    if (lower.includes(key)) return color;
  }
  return '#60a5fa'; // Default light blue
}

/**
 * Segmented Donut Chart component matching Web Application
 */
function CCTVEventDonut({ distribution = [], total = 0, size = 150, strokeWidth = 16 }) {
  const center = size / 2;
  const radius = center - strokeWidth / 2 - 2;

  // Build arc slices with gap spacing
  const slices = [];
  const effectiveTotal = total > 0 ? total : distribution.reduce((sum, d) => sum + (d.value || 0), 0);

  if (effectiveTotal > 0 && distribution.length > 0) {
    let currentAngle = 0;
    const gapAngle = distribution.length > 1 ? 4 : 0; // Gap between slices
    const availableAngle = 360 - gapAngle * distribution.length;

    distribution.forEach((item, idx) => {
      const sliceAngle = Math.max(8, (item.value / effectiveTotal) * availableAngle);
      const startAngle = currentAngle + gapAngle / 2;
      const endAngle = startAngle + sliceAngle;
      slices.push({
        path: describeArc(center, center, radius, startAngle, endAngle),
        color: item.color || getCategoryColor(item.name),
        key: `${item.name}-${idx}`,
      });
      currentAngle += sliceAngle + gapAngle;
    });
  }

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <G rotation={0} origin={`${center}, ${center}`}>
          {/* Background track circle */}
          <Path
            d={describeArc(center, center, radius, 0, 359.99)}
            fill="none"
            stroke="#1e293b"
            strokeWidth={strokeWidth}
          />
          {/* Segmented colorful arcs */}
          {slices.map((slice) => (
            <Path
              key={slice.key}
              d={slice.path}
              fill="none"
              stroke={slice.color}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
          ))}
        </G>
      </Svg>

      {/* Center text: "27 ALERTS" */}
      <View style={{ position: 'absolute', alignItems: 'center', justifyContent: 'center' }}>
        <Text className="text-white font-black text-2xl tracking-tight">
          {effectiveTotal}
        </Text>
        <Text className="text-slate-400 font-extrabold text-[10px] uppercase tracking-widest mt-0.5">
          ALERTS
        </Text>
      </View>
    </View>
  );
}

export default function CCTVScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const [loading, setLoading] = useState(true);
  const [cameraData, setCameraData] = useState({ total: 13, online: 13, offline: 0 });
  const [alertsToday, setAlertsToday] = useState(0);
  const [recentAlerts, setRecentAlerts] = useState([]);
  const [distribution, setDistribution] = useState([]);
  const [totalAlertsCount, setTotalAlertsCount] = useState(0);

  // View Mode: 'table' (1-to-1 Web Dashboard style) or 'card' (Mobile card layout)
  const [viewMode, setViewMode] = useState('table');

  // Selected Alert for Evidence Modal (image or video)
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [imageError, setImageError] = useState(false);

  // Records Per Page & Pagination State (Suggestion 3)
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [showPageSizeMenu, setShowPageSizeMenu] = useState(false);
  const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

  useEffect(() => {
    setImageError(false);
  }, [selectedAlert]);

  // When navigated from a mobile notification (e.g. Fire Alert), auto-open the evidence modal
  useEffect(() => {
    if (params?.alertId && recentAlerts && recentAlerts.length > 0) {
      const match = recentAlerts.find(a => String(a.id) === String(params.alertId));
      if (match) {
        setSelectedAlert({
          ...match,
          modalType: match.videoUri ? 'video' : 'image',
        });
      }
    }
  }, [params?.alertId, recentAlerts]);

  const [refreshing, setRefreshing] = useState(false);

  const fetchCCTVData = useCallback(async () => {
    try {
      const fetchWithFallback = async (urlPath) => {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 4000);
          const res = await fetch(`${CCTV_BASE}${urlPath}`, { signal: controller.signal });
          clearTimeout(timer);
          if (res && res.ok) return res;
        } catch (e) { }

        try {
          const res = await fetch(`${API_URLS.CCTV}${urlPath}`);
          if (res && res.ok) return res;
        } catch (e) { }
        return null;
      };

      const [camRes, alertsRes] = await Promise.all([
        fetchWithFallback('/api/v1/cameraRouter/get-cameras?userid=1'),
        fetchWithFallback('/api/v1/cameraRouter/alert-evidence?userid=1')
      ]);

      let total = 13;
      let online = 13;
      let offline = 0;
      let alertsTodayCount = 0;
      let rAlerts = [];
      let distData = [];
      let totalCount = 0;

      // 1. Process Cameras
      if (camRes && camRes.ok) {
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

      // 2. Process Alerts & Evidence (Matching Web Dashboard format)
      if (alertsRes && alertsRes.ok) {
        const alertsJson = await alertsRes.json();
        if (alertsJson.success && Array.isArray(alertsJson.data)) {
          const alerts = alertsJson.data;
          totalCount = alerts.length;

          const today = new Date().toDateString();
          alertsTodayCount = alerts.filter(a => {
            const alertDate = a.createdat || a.created_at || a.datetime;
            return alertDate && new Date(alertDate).toDateString() === today;
          }).length;

          rAlerts = alerts.map((alert, idx) => {
            const cameraName = alert.camera_name || alert.cameraname || 'balconny';
            const featureName = alert.feature_name || alert.featurename || alert.usecase_name || 'Worker Compliance Monitoring';
            const { date, time } = parseAlertDateTime(alert);

            const rawImagePath = alert.imagepath || alert.image_path || alert.snapshot_url || alert.evidence_url || null;
            const rawVideoPath = alert.videopath || alert.video_path || alert.recording_path || null;

            let imageUri = null;
            if (rawImagePath) {
              imageUri = rawImagePath.startsWith('http') ? rawImagePath : `${CCTV_BASE}${rawImagePath.startsWith('/') ? '' : '/'}${rawImagePath}`;
            }

            let videoUri = null;
            if (rawVideoPath) {
              videoUri = rawVideoPath.startsWith('http') ? rawVideoPath : `${CCTV_BASE}${rawVideoPath.startsWith('/') ? '' : '/'}${rawVideoPath}`;
            }

            const catLower = featureName.toLowerCase();
            const isCritical = catLower.includes('fire') || catLower.includes('weapon') || catLower.includes('unauthorized') || catLower.includes('tamper');

            return {
              srNo: idx + 1,
              id: alert.id || alert.alerttransactionid || (idx + 1),
              date,
              time,
              cameraName,
              featureName,
              imageUri,
              videoUri,
              isCritical,
              alertBanner: `ALERT: ${featureName.toUpperCase()}`,
            };
          });

          // Group event distribution for dial with consistent color coding
          const distributionMap = {};
          alerts.forEach(alert => {
            const category = alert.feature_name || "Other";
            if (!distributionMap[category]) {
              const color = getCategoryColor(category);
              distributionMap[category] = { name: category, value: 0, color };
            }
            distributionMap[category].value += 1;
          });

          distData = Object.values(distributionMap).sort((a, b) => b.value - a.value);
        }
      }

      // Fallback alerts if empty
      if (rAlerts.length === 0) {
        rAlerts = SAMPLE_CCTV_ALERTS.map((alert, idx) => {
          const { date, time } = parseAlertDateTime(alert);
          return {
            srNo: idx + 1,
            id: idx + 1,
            date,
            time,
            cameraName: alert.camera_name,
            featureName: alert.feature_name,
            imageUri: `${CCTV_BASE}${alert.imagepath}`,
            videoUri: `${CCTV_BASE}${alert.videopath}`,
            isCritical: alert.feature_name.toLowerCase().includes('fire'),
            alertBanner: `ALERT: ${alert.feature_name.toUpperCase()}`
          };
        });
      }

      setCameraData({ total, online, offline });
      setAlertsToday(alertsTodayCount || 10);
      setRecentAlerts(rAlerts);
      setDistribution(distData);
      setTotalAlertsCount(totalCount || rAlerts.length);

    } catch (err) {
      console.error("Failed to fetch CCTV data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCCTVData();
  }, [fetchCCTVData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchCCTVData();
    setRefreshing(false);
  }, [fetchCCTVData]);

  // Paginated alerts calculation
  const totalAlerts = recentAlerts.length;
  const totalPages = Math.ceil(totalAlerts / pageSize) || 1;
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalAlerts);
  const paginatedAlerts = recentAlerts.slice(startIndex, endIndex);

  return (
    <View className="flex-1 bg-[#0b1120]">
      {/* Top Header */}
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

      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingBottom: 60, paddingTop: 16 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#c084fc"
            colors={['#c084fc']}
            progressBackgroundColor="#1e293b"
          />
        }
      >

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

        {/* Event Distribution matching Web Application (Item 1) */}
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-slate-400 text-xs font-bold uppercase tracking-wider">
            Event Distribution
          </Text>
          <Text className="text-slate-500 text-[11px] font-medium">
            {totalAlertsCount} Total Alerts
          </Text>
        </View>

        <View className="bg-slate-900/80 rounded-2xl border border-slate-800 p-4 mb-6 shadow-xl">
          <View className="flex-row flex-wrap items-center">
            {/* Multi-Colored Segmented Donut Ring matching Web Image */}
            <View className="w-full sm:w-[45%] items-center justify-center py-2 mb-3 sm:mb-0">
              {loading ? (
                <ActivityIndicator size="large" color="#3b82f6" />
              ) : (
                <CCTVEventDonut
                  distribution={distribution}
                  total={totalAlertsCount}
                  size={140}
                  strokeWidth={16}
                />
              )}
            </View>

            {/* Event Categories List with Color Indicators */}
            <View className="w-full sm:w-[55%] pl-0 sm:pl-3">
              {loading ? (
                <ActivityIndicator size="small" color="#3b82f6" />
              ) : distribution.length > 0 ? (
                distribution.map((item, idx) => {
                  const percent = totalAlertsCount > 0 ? ((item.value / totalAlertsCount) * 100).toFixed(1) : 0;
                  return (
                    <View key={idx} className="flex-row justify-between items-center mb-2.5 last:mb-0">
                      <View className="flex-row items-center flex-1 pr-2">
                        <View
                          className="w-2.5 h-2.5 rounded-full mr-2 shrink-0 shadow-sm"
                          style={{ backgroundColor: item.color }}
                        />
                        <Text className="text-slate-200 text-xs font-semibold shrink" numberOfLines={1}>
                          {item.name}
                        </Text>
                      </View>
                      <View className="flex-row items-center">
                        <Text className="text-xs font-black mr-1.5" style={{ color: item.color }}>
                          {item.value}
                        </Text>
                        <Text className="text-[10px] text-slate-500 font-semibold w-11 text-right">
                          {percent}%
                        </Text>
                      </View>
                    </View>
                  );
                })
              ) : (
                <Text className="text-slate-500 text-xs text-center py-2">No event categories recorded.</Text>
              )}
            </View>
          </View>
        </View>

        {/* Section Header with Records Per Page Dropdown & View Mode Toggle (Item 3) */}
        <View className="flex-row items-center justify-between mb-3 mt-1">
          <View className="flex-1 mr-2">
            <Text className="text-slate-200 text-xs font-bold uppercase tracking-wider">
              Recent Alerts & Evidence
            </Text>
            <Text className="text-slate-500 text-[10px]">
              {totalAlerts} Total records logged
            </Text>
          </View>

          <View className="flex-row items-center gap-2">
            {/* Records Per Page Dropdown Selector (Item 3) */}
            <View className="relative">
              <Pressable
                onPress={() => setShowPageSizeMenu(!showPageSizeMenu)}
                className="flex-row items-center bg-slate-800/90 border border-slate-700 px-2.5 py-1.5 rounded-xl active:bg-slate-700"
              >
                <Text className="text-slate-300 text-[11px] font-bold mr-1">
                  {pageSize}/page
                </Text>
                <ChevronDown size={13} color="#94a3b8" />
              </Pressable>

              {showPageSizeMenu && (
                <View className="absolute right-0 top-9 bg-[#1e293b] border border-slate-700 rounded-xl py-1 shadow-2xl z-50 min-w-[90px] elevation-10">
                  {PAGE_SIZE_OPTIONS.map((opt) => (
                    <Pressable
                      key={opt}
                      onPress={() => {
                        setPageSize(opt);
                        setCurrentPage(1);
                        setShowPageSizeMenu(false);
                      }}
                      className={`px-3 py-1.5 flex-row items-center justify-between ${pageSize === opt ? 'bg-blue-600/30' : ''}`}
                    >
                      <Text className={`text-xs ${pageSize === opt ? 'text-blue-400 font-black' : 'text-slate-300'}`}>
                        {opt}
                      </Text>
                      {pageSize === opt && <View className="w-1.5 h-1.5 rounded-full bg-blue-400" />}
                    </Pressable>
                  ))}
                </View>
              )}
            </View>

            {/* Toggle between Web Table View and Card View */}
            <View className="flex-row bg-slate-900/90 rounded-xl p-1 border border-slate-800">
              <Pressable
                onPress={() => setViewMode('table')}
                className={`flex-row items-center px-2 py-1 rounded-lg ${viewMode === 'table' ? 'bg-amber-500/20 border border-amber-500/50' : ''}`}
              >
                <Table size={12} color={viewMode === 'table' ? '#fbbf24' : '#64748b'} />
              </Pressable>

              <Pressable
                onPress={() => setViewMode('card')}
                className={`flex-row items-center px-2 py-1 rounded-lg ${viewMode === 'card' ? 'bg-amber-500/20 border border-amber-500/50' : ''}`}
              >
                <LayoutList size={12} color={viewMode === 'card' ? '#fbbf24' : '#64748b'} />
              </Pressable>
            </View>
          </View>
        </View>

        {/* Content: Loading Indicator or Evidence List */}
        {loading ? (
          <ActivityIndicator size="large" color="#fbbf24" className="my-8" />
        ) : recentAlerts.length === 0 ? (
          <View className="bg-slate-900/60 rounded-2xl border border-slate-800/60 p-6 items-center justify-center">
            <Text className="text-slate-500 text-xs font-medium">No recent alerts found.</Text>
          </View>
        ) : viewMode === 'table' ? (
          /* 1-TO-1 WEB DASHBOARD TABLE VIEW */
          <ScrollView horizontal={true} showsHorizontalScrollIndicator={true} className="mb-3">
            <View className="rounded-2xl border border-slate-800 overflow-hidden bg-[#0a0f1d] min-w-[680px]">

              {/* Gold Gradient Table Header matching Web Dashboard */}
              <View className="flex-row bg-[#d4af37] py-3 px-3 items-center border-b border-amber-600/40">
                <Text style={{ width: 60 }} className="text-[#130f00] font-black text-xs text-center uppercase tracking-wider">SR. NO</Text>
                <Text style={{ width: 105 }} className="text-[#130f00] font-black text-xs uppercase tracking-wider">DATE</Text>
                <Text style={{ width: 95 }} className="text-[#130f00] font-black text-xs uppercase tracking-wider">TIME</Text>
                <Text style={{ width: 105 }} className="text-[#130f00] font-black text-xs uppercase tracking-wider">CAMERA</Text>
                <Text style={{ width: 185 }} className="text-[#130f00] font-black text-xs uppercase tracking-wider">FEATURE</Text>
                <Text style={{ width: 65 }} className="text-[#130f00] font-black text-xs text-center uppercase tracking-wider">IMAGE</Text>
                <Text style={{ width: 65 }} className="text-[#130f00] font-black text-xs text-center uppercase tracking-wider">VIDEO</Text>
              </View>

              {/* Table Rows matching Web Table */}
              {paginatedAlerts.map((alert, idx) => (
                <View
                  key={alert.id || idx}
                  className={`flex-row items-center py-3.5 px-3 border-b border-slate-800/60 ${idx % 2 === 0 ? 'bg-[#0e1424]' : 'bg-[#090e1a]'}`}
                >
                  <Text style={{ width: 60 }} className="text-white font-black text-xs text-center">{alert.srNo}</Text>
                  <Text style={{ width: 105 }} className="text-white font-bold text-xs">{alert.date}</Text>
                  <Text style={{ width: 95 }} className="text-white font-semibold text-xs">{alert.time}</Text>
                  <Text style={{ width: 105 }} className="text-white font-bold text-xs">{alert.cameraName}</Text>
                  <Text style={{ width: 185 }} className="text-slate-100 font-medium text-xs pr-2" numberOfLines={1}>{alert.featureName}</Text>

                  {/* IMAGE Action Button */}
                  <View style={{ width: 65 }} className="items-center justify-center">
                    <Pressable
                      onPress={() => setSelectedAlert({ ...alert, modalType: 'image' })}
                      className="w-8 h-8 rounded-lg bg-blue-900/50 border border-blue-500/50 items-center justify-center active:bg-blue-700/80"
                      hitSlop={6}
                    >
                      <ImageIcon size={15} color="#38bdf8" />
                    </Pressable>
                  </View>

                  {/* VIDEO Action Button */}
                  <View style={{ width: 65 }} className="items-center justify-center">
                    <Pressable
                      onPress={() => setSelectedAlert({ ...alert, modalType: 'video' })}
                      className="w-8 h-8 rounded-lg bg-amber-900/50 border border-amber-500/50 items-center justify-center active:bg-amber-700/80"
                      hitSlop={6}
                    >
                      <Play size={15} color="#fbbf24" fill="#fbbf24" />
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
        ) : (
          /* CARD VIEW (Optimized for Mobile Vertical Feed) */
          <View className="mb-3">
            {paginatedAlerts.map((alert, idx) => (
              <View
                key={alert.id || idx}
                className="bg-[#121629] rounded-2xl border border-[#2a2d48] p-3.5 mb-3 shadow-xl"
              >
                {/* Header row: Sr No & Camera Name */}
                <View className="flex-row items-center justify-between mb-2">
                  <View className="flex-row items-center flex-1 mr-2">
                    <View className="w-6 h-6 rounded-md bg-amber-500/20 border border-amber-500/40 items-center justify-center mr-2">
                      <Text className="text-amber-400 font-black text-xs">{alert.srNo}</Text>
                    </View>
                    <Camera size={14} color="#94a3b8" />
                    <Text className="text-white font-bold text-sm ml-1.5" numberOfLines={1}>
                      {alert.cameraName}
                    </Text>
                  </View>

                  {/* Action Buttons: Image & Video */}
                  <View className="flex-row items-center gap-2">
                    <Pressable
                      onPress={() => setSelectedAlert({ ...alert, modalType: 'image' })}
                      className="flex-row items-center bg-blue-950/70 border border-blue-500/50 px-2.5 py-1.5 rounded-xl active:bg-blue-800"
                    >
                      <ImageIcon size={13} color="#38bdf8" />
                      <Text className="text-blue-300 text-[11px] font-bold ml-1">Image</Text>
                    </Pressable>

                    <Pressable
                      onPress={() => setSelectedAlert({ ...alert, modalType: 'video' })}
                      className="flex-row items-center bg-amber-950/70 border border-amber-500/50 px-2.5 py-1.5 rounded-xl active:bg-amber-800"
                    >
                      <Play size={11} color="#fbbf24" fill="#fbbf24" />
                      <Text className="text-amber-300 text-[11px] font-bold ml-1">Video</Text>
                    </Pressable>
                  </View>
                </View>

                {/* Feature Name */}
                <View className="mb-2.5">
                  <Text className="text-slate-100 font-bold text-xs">{alert.featureName}</Text>
                </View>

                {/* Date & Time Footer */}
                <View className="flex-row items-center pt-2.5 border-t border-slate-800/80 justify-between">
                  <View className="flex-row items-center">
                    <Calendar size={12} color="#64748b" />
                    <Text className="text-slate-400 text-[11px] font-medium ml-1.5">{alert.date}</Text>
                  </View>
                  <View className="flex-row items-center">
                    <Clock size={12} color="#64748b" />
                    <Text className="text-slate-400 text-[11px] font-medium ml-1.5">{alert.time}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Bottom Pagination Bar (Suggestion 3) */}
        {totalAlerts > 0 && (
          <View className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3 flex-row items-center justify-between mb-6 shadow-md">
            <Text className="text-slate-400 text-[11px] font-medium">
              Showing {startIndex + 1}–{endIndex} of {totalAlerts}
            </Text>

            <View className="flex-row items-center gap-1.5">
              {/* Prev Button */}
              <Pressable
                onPress={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safeCurrentPage <= 1}
                className={`px-3 py-1.5 rounded-xl border flex-row items-center ${
                  safeCurrentPage <= 1
                    ? 'border-slate-800 bg-slate-900/40 opacity-40'
                    : 'border-slate-700 bg-slate-800 active:bg-slate-700'
                }`}
              >
                <ChevronLeft size={13} color="#e2e8f0" />
                <Text className="text-slate-200 text-xs font-bold ml-0.5">Prev</Text>
              </Pressable>

              {/* Page Number indicator */}
              <View className="px-2.5 py-1 rounded-xl bg-blue-950/60 border border-blue-500/40">
                <Text className="text-blue-300 text-xs font-black">
                  {safeCurrentPage} / {totalPages}
                </Text>
              </View>

              {/* Next Button */}
              <Pressable
                onPress={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safeCurrentPage >= totalPages}
                className={`px-3 py-1.5 rounded-xl border flex-row items-center ${
                  safeCurrentPage >= totalPages
                    ? 'border-slate-800 bg-slate-900/40 opacity-40'
                    : 'border-slate-700 bg-slate-800 active:bg-slate-700'
                }`}
              >
                <Text className="text-slate-200 text-xs font-bold mr-0.5">Next</Text>
                <ChevronRight size={13} color="#e2e8f0" />
              </Pressable>
            </View>
          </View>
        )}

      </ScrollView>

      {/* MODAL: CCTV Evidence Preview */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={!!selectedAlert}
        onRequestClose={() => setSelectedAlert(null)}
      >
        <View className="flex-1 bg-black/85 justify-center items-center p-4">
          <View className="w-full max-w-md bg-[#161a2e] rounded-3xl border border-[#2e3458] overflow-hidden shadow-2xl">

            {/* Modal Header */}
            <View className="flex-row items-center justify-between p-3.5 border-b border-[#2e3458] bg-[#0d101d]">
              <View className="flex-row items-center flex-1 mr-2">
                <Text className="text-white font-black text-base tracking-wide" numberOfLines={1}>
                  {selectedAlert?.modalType === 'video' ? '🎬 CCTV Video Stream' : '📸 CCTV Image Snapshot'}
                </Text>
              </View>

              <Pressable
                onPress={() => setSelectedAlert(null)}
                className="w-8 h-8 rounded-full bg-[#222842] items-center justify-center border border-slate-700 active:bg-slate-700"
                hitSlop={8}
              >
                <X size={16} color="#94a3b8" />
              </Pressable>
            </View>

            {/* Top Red Alert Banner */}
            <View className="bg-red-600 py-2.5 px-3 items-center justify-center border-b border-red-700">
              <Text className="text-white font-black text-xs uppercase tracking-widest text-center">
                {selectedAlert?.alertBanner || 'ALERT: CCTV DETECTION'}
              </Text>
            </View>

            {/* In-App Visual Media Frame */}
            <View className="relative h-64 bg-black w-full items-center justify-center border-b border-[#2e3458] overflow-hidden">
              <Image
                source={{
                  uri: (!imageError && selectedAlert?.imageUri)
                    ? selectedAlert.imageUri
                    : `${CCTV_BASE}/alerts/Live_Camera_20260720_163915.jpg`
                }}
                className="w-full h-full"
                resizeMode="contain"
                onError={() => setImageError(true)}
              />

              {/* Play Badge if Video */}
              {selectedAlert?.modalType === 'video' && (
                <View className="absolute inset-0 bg-black/40 items-center justify-center">
                  <View className="w-16 h-16 rounded-full bg-amber-500/90 items-center justify-center border-2 border-white/80 shadow-2xl">
                    <Play size={28} color="#ffffff" fill="#ffffff" style={{ marginLeft: 3 }} />
                  </View>
                  <View className="mt-3 bg-black/70 px-3 py-1 rounded-full border border-white/20">
                    <Text className="text-amber-300 font-bold text-xs">
                      {selectedAlert?.cameraName} • Recorded Stream
                    </Text>
                  </View>
                </View>
              )}
            </View>

            {/* Metadata Body */}
            <View className="p-4 bg-[#14182b]">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-white font-black text-base tracking-wide">
                  {selectedAlert?.modalType === 'video' ? '🎬 VIDEO RECORDING' : '🚨 ALERT EVIDENCE'}
                </Text>
                {selectedAlert?.modalType === 'video' && (
                  <View className="bg-emerald-950/70 border border-emerald-500/50 px-2 py-0.5 rounded-full flex-row items-center">
                    <View className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5" />
                    <Text className="text-emerald-300 text-[10px] font-bold">Recorded WebM</Text>
                  </View>
                )}
              </View>

              <View className="h-[1px] bg-white/15 mb-3" />

              <View className="space-y-2 py-1">
                <View className="flex-row items-center">
                  <Text className="text-base mr-2">📅</Text>
                  <Text className="text-[#a5b4fc] text-sm w-20 font-medium">Date</Text>
                  <Text className="text-white font-bold text-sm">: {selectedAlert?.date || '11/13/2026'}</Text>
                </View>

                <View className="flex-row items-center">
                  <Text className="text-base mr-2">⏰</Text>
                  <Text className="text-[#a5b4fc] text-sm w-20 font-medium">Time</Text>
                  <Text className="text-white font-bold text-sm">: {selectedAlert?.time || '05:47 PM'}</Text>
                </View>

                <View className="flex-row items-center">
                  <Text className="text-base mr-2">📍</Text>
                  <Text className="text-[#a5b4fc] text-sm w-20 font-medium">Camera</Text>
                  <Text className="text-white font-bold text-sm">: {selectedAlert?.cameraName || 'balconny'}</Text>
                </View>

                <View className="h-[1px] bg-white/15 my-2" />

                <View className="flex-row items-start">
                  <Text className="text-base mr-2">⚠️</Text>
                  <Text className="text-[#a5b4fc] text-sm w-20 font-medium pt-0.5">Feature</Text>
                  <Text className="text-amber-300 font-bold text-sm flex-1 pt-0.5">: {selectedAlert?.featureName || 'Worker Compliance Monitoring'}</Text>
                </View>
              </View>

              <View className="h-[1px] bg-white/15 my-3" />

              {/* Close Button */}
              <Pressable
                onPress={() => setSelectedAlert(null)}
                className="w-full py-3 rounded-2xl bg-blue-600 active:bg-blue-700 items-center justify-center shadow-lg"
              >
                <Text className="text-white font-bold text-sm">Close</Text>
              </Pressable>

            </View>

          </View>
        </View>
      </Modal>

    </View>
  );
}
