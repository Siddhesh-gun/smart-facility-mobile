import {
  AlertTriangle,
  ArrowRight,
  Camera,
  ChevronRight,
  Clock,
  Flame,
  HardHat,
  Layers,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DETECTION_API_URL } from "../../../config.js";
import PageHeader from "../../ui/common/PageHeader";
import { useTheme } from "../../ui/Settings/themeUtils";

// API Configuration
const SAFETY_API_URL = "http://110.227.253.23:8707";
const API_URL_CAMERA = "http://110.227.253.23:8707";
const LIVE_STREAM_URL = "http://110.227.253.23:8081";

/* ---------- Reusable bits ---------- */

function Panel({ children, className = "", accentColor }) {
  const { themeUtils } = useTheme();
  return (
    <div
      style={{
        backgroundColor: themeUtils.getBgColor("card"),
        borderColor: themeUtils.getBorderColor(),
        border: `1px solid ${themeUtils.getBorderColor()}`,
        position: "relative",
        overflow: "hidden",
      }}
      className={`rounded-md ${className}`}
    >
      {accentColor && (
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0,
          height: 2.5, background: `linear-gradient(90deg, ${accentColor}80, ${accentColor}20)`,
          borderRadius: "6px 6px 0 0"
        }} />
      )}
      {children}
    </div>
  );
}

function PanelHeader({ title, action, icon, iconColor = "#22d3ee" }) {
  const { themeUtils } = useTheme();
  return (
    <div className="flex items-center justify-between px-4 py-2.5 border-b" style={{ borderColor: themeUtils.getBorderColor() }}>
      <div className="flex items-center gap-2.5 text-[13px] font-semibold text-white">
        {icon && (
          <div className="icon-wrap" style={{
            width: 26, height: 26, borderRadius: 6,
            background: `${iconColor}14`,
            border: `1px solid ${iconColor}25`,
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
          }}>
            {icon}
          </div>
        )}
        <span>{title}</span>
      </div>
      {action && (
        <button
          className="flex items-center gap-1 text-[11px] transition cursor-pointer"
          style={{ color: themeUtils.getPrimaryColor() }}
        >
          {action} <ChevronRight className="w-3 h-3" />
        </button>
      )}
    </div>
  );
}

/* ---------- Helper Functions ---------- */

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

const formatAlertTime = (dateString) => {
  if (!dateString) return "Just now";
  const date = new Date(dateString);
  return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
};

const getSeverityFromTitle = (title) => {
  const titleLower = title?.toLowerCase() || "";
  if (titleLower.includes("fire")) return { severity: "Critical", badge: "red" };
  if (titleLower.includes("unauthorized") || titleLower.includes("access")) return { severity: "High", badge: "orange" };
  return { severity: "Medium", badge: "yellow" };
};

/* ---------- KPI cards with API data ---------- */

const kpis = (dashboardFacts) => [
  {
    icon: <Camera className="w-5 h-5 text-cyan-300" />,
    iconBg: "bg-cyan-500/15",
    label: "TOTAL CAMERAS",
    value: dashboardFacts?.cameras?.value?.toString() || "0",
    sub: "Active Cameras",
    accentColor: "#22d3ee",
    details: [
      { label: "Online", value: dashboardFacts?.cameras?.online_value || 0, color: "text-green-400" },
      { label: "Offline", value: dashboardFacts?.cameras?.offline_value || 0, color: "text-red-400" },
    ],
  },
  {
    icon: <HardHat className="w-5 h-5 text-orange-300" />,
    iconBg: "bg-orange-500/15",
    label: "PPE VIOLATIONS TODAY",
    value: dashboardFacts?.ppe_violations_today?.value?.toString() || "0",
    sub: "Total Violations",
    accentColor: "#f97316",
    details: (dashboardFacts?.ppe_feature_wise_today || []).slice(0, 4).map(item => ({
      label: item.feature_name.replace(" detection", "").replace("Monitoring", "").substring(0, 20),
      value: item.today_count,
      color: "text-white"
    })),
  },
  {
    icon: <Flame className="w-5 h-5 text-red-400" />,
    iconBg: "bg-red-500/15",
    label: "FIRE ALERTS",
    value: dashboardFacts?.fire_detection?.today_count?.toString() || "0",
    sub: "Total Alerts",
    accentColor: "#ef4444",
    details: [
      { label: "Today", value: dashboardFacts?.fire_detection?.today_count || 0, color: "text-red-400" },
      { label: "This Week", value: dashboardFacts?.fire_detection?.week_count || 0, color: "text-orange-300" },
      { label: "This Month", value: dashboardFacts?.fire_detection?.month_count || 0, color: "text-yellow-400" },
    ],
  },
  {
    icon: <ShieldAlert className="w-5 h-5 text-yellow-300" />,
    iconBg: "bg-yellow-500/15",
    label: "UNAUTHORIZED ACCESS",
    value: dashboardFacts?.unauthorized_access_detection?.today_count?.toString() || "0",
    valueColor: "text-yellow-400",
    sub: "Total Alerts",
    accentColor: "#eab308",
    details: [
      { label: "Today", value: dashboardFacts?.unauthorized_access_detection?.today_count || 0, color: "text-green-400" },
      { label: "This Week", value: dashboardFacts?.unauthorized_access_detection?.week_count || 0, color: "text-yellow-400" },
      { label: "This Month", value: dashboardFacts?.unauthorized_access_detection?.month_count || 0, color: "text-red-400" },
    ],
  },
];

function KpiCard({ k }) {
  return (
    <Panel className="p-3" accentColor={k.accentColor}>
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-md ${k.iconBg}`}>{k.icon}</div>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-semibold tracking-wider text-[#8a96b2]">{k.label}</div>
          <div className={`text-base font-semibold leading-tight ${k.valueColor ?? "text-white"}`}>{k.value}</div>
          <div className="text-[11px] text-[#8a96b2]">{k.sub}</div>
        </div>
      </div>
      <div className="mt-1 border-t border-[#1f2a44] grid grid-cols-4 gap-1 text-center">
        {k.details.map((d) => (
          <div key={d.label}>
            <div className={`text-sm font-semibold ${d.color}`}>{d.value}</div>
            <div className="text-[9px] text-[#8a96b2] leading-tight">{d.label}</div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

/* ---------- Live Camera Feed Component ---------- */

function LiveCamCard({ camera, imageSrc, violations, status }) {
  const getStatusBadgeColor = (status) => {
    if (status === "Critical") return "bg-red-500/80";
    if (status === "Warning") return "bg-yellow-500/80";
    return "bg-green-500/80";
  };

  return (
    <div className="rounded-md overflow-hidden border border-[#1f2a44] bg-[#0f1828]">
      <div className="px-2 py-1.5 text-[11px] font-medium text-white truncate">
        {camera.camera_name || camera.zone}
      </div>
      <div className="relative h-[120px] bg-[#0a0f1a] overflow-hidden">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={camera.camera_name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[#8a96b2] text-xs">
            Loading stream...
          </div>
        )}
        <span className="absolute top-1.5 left-1.5 flex items-center gap-1 bg-red-600 text-white text-[9px] font-semibold px-1.5 py-0.5 rounded">
          <span className="w-1 h-1 rounded-full bg-white animate-pulse" /> LIVE
        </span>
        {status && (
          <span className={`absolute top-1.5 right-1.5 ${getStatusBadgeColor(status)} text-white text-[9px] font-semibold px-1.5 py-0.5 rounded`}>
            {status}
          </span>
        )}
      </div>
      <div className="px-2 py-1.5 flex items-center justify-between text-[10px]">
        <span className="text-[#8a96b2]">
          PPE Violations: <span className="text-white font-semibold">{violations || 0}</span>
        </span>
      </div>
    </div>
  );
}

/* ---------- Real-Time Violations (from API) ---------- */

function ViolationRow({ v }) {
  const getIcon = (title) => {
    const titleLower = title?.toLowerCase() || "";
    if (titleLower.includes("fire")) return <Flame className="w-4 h-4 text-red-400" />;
    if (titleLower.includes("unauthorized") || titleLower.includes("access")) return <ShieldAlert className="w-4 h-4 text-yellow-300" />;
    return <HardHat className="w-4 h-4 text-orange-300" />;
  };

  const getBgColor = (title) => {
    const titleLower = title?.toLowerCase() || "";
    if (titleLower.includes("fire")) return "bg-red-500/15";
    if (titleLower.includes("unauthorized") || titleLower.includes("access")) return "bg-yellow-500/15";
    return "bg-orange-500/15";
  };

  const { severity } = getSeverityFromTitle(v.title);

  return (
    <div className="flex items-center gap-3 px-3 py-2 hover:bg-white/5 transition rounded-md">
      <div className="relative">
        <div className={`p-1.5 rounded-md ${getBgColor(v.title)}`}>{getIcon(v.title)}</div>
        {v.image_path && (
          <div className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-200 z-10">
            <img
              src={v.image_path}
              alt="Alert"
              className="w-12 h-12 rounded-md object-cover border border-cyan-400 shadow-lg"
              style={{ position: "absolute", left: "100%", top: 0, marginLeft: "4px" }}
            />
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[12px] font-semibold text-white truncate">{v.title || "Alert Detected"}</div>
        <div className="text-[10px] text-[#8a96b2] truncate">{v.camera_name || "Unknown Camera"}</div>
      </div>
      <div className="text-right">
        <div className="text-[10px] text-[#8a96b2]">{formatAlertTime(v.datetime)}</div>
        <div className={`text-[10px] font-semibold ${severity === "Critical" ? "text-red-400" : severity === "High" ? "text-orange-300" : "text-yellow-400"}`}>
          ● {severity}
        </div>
      </div>
    </div>
  );
}

/* ---------- PPE Compliance Overview (from API) - Shows Total Counts ---------- */

function PpeOverview({ distributionData, loading }) {
  const total = distributionData.reduce((sum, d) => sum + d.value, 0);

  const donutData = distributionData.map(d => ({
    name: d.name,
    value: d.value,
    color: d.color
  }));

  return (
    <Panel className="flex flex-col h-full">
      <PanelHeader title="EVENTS DISTRIBUTION (ALL TIME)" icon={<Layers className="w-3.5 h-3.5" style={{ color: "#8b5cf6" }} />} iconColor="#8b5cf6" />
      <div className="flex-1 flex items-center gap-3 p-3">
        <div className="relative w-[110px] h-[110px] shrink-0">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={donutData} dataKey="value" innerRadius={36} outerRadius={52} stroke="none" startAngle={90} endAngle={-270}>
                {donutData.map((e, i) => (
                  <Cell key={i} fill={e.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-xl font-semibold text-white">{loading ? "—" : total}</div>
            <div className="text-[8px] text-[#8a96b2]">Total<br />Events</div>
          </div>
        </div>
        <div className="flex-1 space-y-1.5">
          {donutData.map((item) => (
            <div key={item.name} className="flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-1.5 text-[#cfd6e6]">
                <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: item.color }} />
                {item.name.replace("Worker Compliance Monitoring", "Compliance").replace("UnAuthorize Access Detection", "Unauthorized Access")}
              </div>
              <span className="font-semibold text-white">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}

/* ---------- Safety Alert Trend - Dynamic Use Case Lines ---------- */

function TrendChart({ weeklyData, useCases, loading }) {
  const useCaseColors = {
    "Worker Compliance Monitoring": "#22d3ee",
    "Fire Detection": "#ef4444",
    "UnAuthorize Access Detection": "#f59e0b",
    "safety Shoes detection": "#10b981",
    "vest detection": "#8b5cf6",
    "helmet detection": "#ec4899",
    "default": "#3b82f6"
  };

  const getColorForUseCase = (name) => {
    return useCaseColors[name] || useCaseColors.default;
  };

  const getShortName = (name) => {
    if (name === "Worker Compliance Monitoring") return "Compliance";
    if (name === "UnAuthorize Access Detection") return "Unauthorized Access";
    if (name === "safety Shoes detection") return "Safety Shoes";
    if (name === "vest detection") return "No Vest";
    if (name === "helmet detection") return "No Helmet";
    if (name === "Fire Detection") return "Fire";
    return name.substring(0, 12);
  };

  return (
    <Panel className="h-full">
      <PanelHeader title="SAFETY ALERT TREND (THIS WEEK)" icon={<TrendingUp className="w-3.5 h-3.5" style={{ color: "#3b82f6" }} />} iconColor="#3b82f6" />
      <div className="h-[220px] p-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={weeklyData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid stroke="#1f2a44" strokeDasharray="3 3" />
            <XAxis dataKey="day" tick={{ fill: "#8a96b2", fontSize: 9 }} axisLine={{ stroke: "#1f2a44" }} tickLine={false} />
            <YAxis tick={{ fill: "#8a96b2", fontSize: 9 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: "#0f1828", border: "1px solid #1f2a44", fontSize: 11 }}
              formatter={(value, name) => [value, name]}
            />
            <Legend
              wrapperStyle={{ fontSize: 10 }}
              iconType="circle"
              formatter={(value) => {
                const shortName = getShortName(value);
                return <span style={{ color: "#cfd6e6" }}>{shortName}</span>;
              }}
            />
            {useCases.map((useCase) => (
              <Line
                key={useCase.name}
                type="monotone"
                dataKey={useCase.name}
                name={useCase.name}
                stroke={getColorForUseCase(useCase.name)}
                strokeWidth={2}
                dot={{ r: 3, fill: getColorForUseCase(useCase.name), strokeWidth: 1, stroke: "#fff" }}
                activeDot={{ r: 5 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}

/* ---------- Dashboard Component ---------- */

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(null);
  const [dashboardFacts, setDashboardFacts] = useState(null);
  const [recentAlerts, setRecentAlerts] = useState([]);
  const [distributionData, setDistributionData] = useState([]);
  const [weeklyTrendData, setWeeklyTrendData] = useState([]);
  const [useCases, setUseCases] = useState([]);
  const { themeUtils, theme } = useTheme();

  // Camera stream states
  const [cameras, setCameras] = useState([]);
  const [imageSrcs, setImageSrcs] = useState({});
  const [cameraViolations, setCameraViolations] = useState({});
  const socketsRef = useRef({});

  const user_id = 1;
  const premiseid = 1;

  // Generate weekly trend data from recent alerts
  const generateWeeklyTrendFromAlerts = (alerts, useCasesList) => {
    console.log("Generating weekly trend from alerts:", alerts);

    const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const today = new Date();
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    // Initialize data structure for last 7 days
    const weeklyCounts = {};
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      const dayName = dayNames[date.getDay()];
      weeklyCounts[dayName] = {};

      // Initialize all use cases with 0
      useCasesList.forEach(uc => {
        weeklyCounts[dayName][uc.name] = 0;
      });
    }

    // Count alerts by day and use case
    alerts.forEach(alert => {
      if (!alert.datetime) return;

      const alertDate = new Date(alert.datetime);
      const dayName = dayNames[alertDate.getDay()];
      const alertTitle = alert.title || "";

      // Determine which use case this alert belongs to
      let matchedUseCase = null;
      if (alertTitle.toLowerCase().includes("fire")) {
        matchedUseCase = "Fire Detection";
      } else if (alertTitle.toLowerCase().includes("unauthorized") || alertTitle.toLowerCase().includes("access")) {
        matchedUseCase = "UnAuthorize Access Detection";
      } else if (alertTitle.toLowerCase().includes("helmet")) {
        matchedUseCase = "helmet detection";
      } else if (alertTitle.toLowerCase().includes("vest")) {
        matchedUseCase = "vest detection";
      } else if (alertTitle.toLowerCase().includes("safety shoes")) {
        matchedUseCase = "safety Shoes detection";
      } else if (alertTitle.toLowerCase().includes("compliance")) {
        matchedUseCase = "Worker Compliance Monitoring";
      }

      if (matchedUseCase && weeklyCounts[dayName] && weeklyCounts[dayName][matchedUseCase] !== undefined) {
        weeklyCounts[dayName][matchedUseCase]++;
      }
    });

    // Convert to array format for recharts
    const chartData = weekDays.map(day => ({
      day: day,
      ...(weeklyCounts[day] || {})
    }));

    console.log("Generated weekly trend data:", chartData);
    return chartData;
  };

  // Fetch Cameras and Setup WebSockets
  const fetchCameras = useCallback(async () => {
    try {
      console.log("Fetching cameras for user_id:", user_id, "premiseid:", premiseid);
      const response = await fetch(`${API_URL_CAMERA}/api/v1/cameraRouter/get-cameras?userid=${user_id}&premiseid=${premiseid}`);
      const result = await response.json();

      console.log("Cameras API response:", result);

      if (result.success && Array.isArray(result.data)) {
        const groupedCameras = result.data.reduce((acc, camera) => {
          if (!acc[camera.camera_id]) {
            acc[camera.camera_id] = {
              camera_id: camera.camera_id,
              camera_name: camera.camera_name,
              live_rtsp_url: camera.live_rtsp_url,
              camera_status: camera.camera_status ?? true,
              violations: 0,
              status: camera.camera_status ? "Safe" : "Critical"
            };
          }
          return acc;
        }, {});

        const camerasList = Object.values(groupedCameras).slice(0, 4);
        console.log("Cameras list:", camerasList);
        setCameras(camerasList);

        camerasList.forEach((camera) => {
          if (camera.camera_status) {
            setupWebSocketForCamera(camera);
          }
        });
      }
    } catch (err) {
      console.error("Error fetching cameras:", err);
    }
  }, [user_id, premiseid]);

  // Setup WebSocket for a specific camera
  const setupWebSocketForCamera = (camera) => {
    const wsEndpoint = `${LIVE_STREAM_URL}/live/ws?rtsp_url=${encodeURIComponent(camera.live_rtsp_url)}`;
    console.log(`Setting up WebSocket for ${camera.camera_name}: ${wsEndpoint}`);

    if (socketsRef.current[camera.camera_id]) {
      socketsRef.current[camera.camera_id].close();
    }

    const socket = new WebSocket(wsEndpoint);
    socketsRef.current[camera.camera_id] = socket;

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setImageSrcs((prev) => ({
          ...prev,
          [camera.camera_id]: `data:image/jpeg;base64,${data.frame}`,
        }));

        if (data.alert) {
          console.log(`Alert detected on ${camera.camera_name}`);
          setCameraViolations((prev) => ({
            ...prev,
            [camera.camera_id]: (prev[camera.camera_id] || 0) + 1
          }));
        }
      } catch (error) {
        console.error("Error processing WebSocket message:", error);
      }
    };

    socket.onerror = (error) => {
      console.error(`WebSocket Error for camera ${camera.camera_name}:`, error);
    };

    socket.onclose = () => {
      console.log(`WebSocket closed for camera: ${camera.camera_name}`);
      setTimeout(() => {
        if (camera.camera_status) {
          setupWebSocketForCamera(camera);
        }
      }, 5000);
    };
  };

  // Fetch Dashboard Facts
  const fetchDashboardFacts = async () => {
    try {
      console.log("Fetching dashboard facts...");
      const response = await fetch(`${SAFETY_API_URL}/api/v1/Dashboards/dashboard-facts?user_id=${user_id}`);
      const result = await response.json();
      console.log("Dashboard facts response:", result);

      if (result.success) {
        setDashboardFacts(result.data);

        if (result.data.ppe_feature_wise_today) {
          const useCaseList = [
            ...result.data.ppe_feature_wise_today.map(item => ({
              name: item.feature_name,
              type: "ppe"
            })),
            { name: "Fire Detection", type: "fire" },
            { name: "UnAuthorize Access Detection", type: "unauthorized" }
          ];
          console.log("Use cases list:", useCaseList);
          setUseCases(useCaseList);
        }
      }
    } catch (err) {
      console.error("Failed to fetch dashboard facts:", err);
    }
  };

  // Fetch Recent Alerts
  const fetchRecentAlerts = async () => {
    try {
      console.log("Fetching recent alerts...");
      const response = await fetch(`${DETECTION_API_URL}/api/v1/cameraRouter/alert-evidence?userid=${user_id}`);
      const result = await response.json();
      console.log("Recent alerts response:", result);

      if (result.success && Array.isArray(result.data)) {
        const sortedData = result.data.sort((a, b) => new Date(b.datetime) - new Date(a.datetime));
        const transformedData = sortedData.slice(0, 3).map(item => ({
          alert_id: item.id,
          title: item.feature_name,
          camera_name: item.camera_name,
          datetime: item.datetime,
          image_path: item.imagepath ? (item.imagepath.startsWith('http') ? item.imagepath : `${DETECTION_API_URL}${item.imagepath}`) : null,
        }));
        setRecentAlerts(transformedData);
        return transformedData;
      }
      return [];
    } catch (err) {
      console.error("Failed to fetch recent alerts:", err);
      return [];
    }
  };

  // Fetch Events Distribution
  const fetchEventsDistribution = async () => {
    try {
      console.log("Fetching events distribution...");
      const response = await fetch(`${SAFETY_API_URL}/api/v1/Dashboards/events-distribution?user_id=${user_id}&days=999`);
      const result = await response.json();
      console.log("Events distribution response:", result);

      if (result.success && result.data) {
        setDistributionData(result.data);
      }
    } catch (err) {
      console.error("Failed to fetch events distribution:", err);
    }
  };

  const refreshAllData = useCallback(async () => {
    console.log("Refreshing all data...");
    setLoading(true);

    const alerts = await fetchRecentAlerts();
    await Promise.all([
      fetchDashboardFacts(),
      fetchEventsDistribution(),
      fetchCameras()
    ]);

    // Generate weekly trend data from actual alerts
    if (useCases.length > 0 && alerts.length > 0) {
      const weeklyData = generateWeeklyTrendFromAlerts(alerts, useCases);
      setWeeklyTrendData(weeklyData);
    } else if (useCases.length > 0) {
      // Fallback: generate empty data structure
      const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const emptyData = weekDays.map(day => ({ day }));
      useCases.forEach(uc => {
        emptyData.forEach(dayData => {
          dayData[uc.name] = 0;
        });
      });
      setWeeklyTrendData(emptyData);
    }

    setLastRefresh(new Date());
    setLoading(false);
  }, [fetchCameras, useCases]);

  // Update weekly trend data when useCases or recentAlerts change
  useEffect(() => {
    if (useCases.length > 0 && recentAlerts.length > 0) {
      const weeklyData = generateWeeklyTrendFromAlerts(recentAlerts, useCases);
      console.log("Updated weekly trend data from alerts:", weeklyData);
      setWeeklyTrendData(weeklyData);
    }
  }, [useCases, recentAlerts]);

  // Cleanup WebSockets on unmount
  useEffect(() => {
    refreshAllData();
    const interval = setInterval(refreshAllData, 60000);

    return () => {
      clearInterval(interval);
      Object.values(socketsRef.current).forEach(socket => {
        if (socket && socket.close) {
          socket.close();
        }
      });
    };
  }, []);

  const kpisData = dashboardFacts ? kpis(dashboardFacts) : kpis(null);

  return (
    <div className="pb-8">
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      <div className="flex flex-col gap-3">
        <PageHeader
          title="Safety Detection Dashboard"
          icon={ShieldAlert}
          description="Real-time monitoring and alerts"
        >
          <div className="flex items-center gap-3">
            {lastRefresh && (
              <span className="text-[11px] text-[#8a96b2] flex items-center gap-2">
                <Clock size={12} />
                Last updated: {lastRefresh.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
              </span>
            )}
            <button
              onClick={refreshAllData}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-medium transition cursor-pointer"
              style={{
                backgroundColor: themeUtils.getPrimaryColor(0.1),
                color: themeUtils.getPrimaryColor(),
                border: `1px solid ${themeUtils.getPrimaryColor(0.25)}`,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = themeUtils.getPrimaryColor(0.2);
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = themeUtils.getPrimaryColor(0.1);
              }}
            >
              <RefreshCw size={14} style={{ animation: loading ? "spin 1s linear infinite" : "none", color: themeUtils.getPrimaryColor() }} />
              Refresh
            </button>
          </div>
        </PageHeader>

        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {kpisData.map((k) => (
            <KpiCard key={k.label} k={k} />
          ))}
        </div>

        {/* Middle row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <Panel className="lg:col-span-2 flex flex-col">
            <PanelHeader title="LIVE CAMERA OVERVIEW" action="View All" icon={<Camera className="w-3.5 h-3.5" style={{ color: "#22d3ee" }} />} iconColor="#22d3ee" />
            <div className="p-3">
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
                {cameras.length > 0 ? (
                  cameras.map((camera) => (
                    <LiveCamCard
                      key={camera.camera_id}
                      camera={camera}
                      imageSrc={imageSrcs[camera.camera_id]}
                      violations={cameraViolations[camera.camera_id] || 0}
                      status={camera.status}
                    />
                  ))
                ) : (
                  <div className="col-span-4 text-center py-8 text-[#8a96b2]">Loading cameras...</div>
                )}
              </div>
            </div>
          </Panel>

          <Panel className="flex flex-col">
            <PanelHeader title="REAL-TIME VIOLATIONS" action="View All" icon={<AlertTriangle className="w-3.5 h-3.5" style={{ color: "#f97316" }} />} iconColor="#f97316" />
            <div className="flex-1 overflow-auto max-h-[400px] p-1.5 divide-y divide-[#1f2a44]/60">
              {loading ? (
                <div className="text-center py-4 text-[#8a96b2]">Loading alerts...</div>
              ) : recentAlerts.length > 0 ? (
                recentAlerts.slice(0, 5).map((v, i) => <ViolationRow key={i} v={v} />)
              ) : (
                <div className="text-center py-4 text-[#8a96b2]">No recent alerts</div>
              )}
            </div>
            <button
              className="py-2 text-[11px] flex items-center justify-center gap-1 transition cursor-pointer border-t"
              style={{ color: themeUtils.getPrimaryColor(), borderColor: themeUtils.getBorderColor() }}
            >
              View All Violations <ArrowRight className="w-3 h-3" />
            </button>
          </Panel>
        </div>

        {/* Bottom row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-1">
            <PpeOverview distributionData={distributionData} loading={loading} />
          </div>
          <div className="md:col-span-2">
            <TrendChart
              weeklyData={weeklyTrendData}
              useCases={useCases}
              loading={loading}
            />
          </div>
        </div>
      </div>
    </div>
  );
}